"""Rebuild the three-snapshot AC table. Requires Python 3.9+ and Node 20+."""

import argparse
import csv
import gzip
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import urllib.request

RAW = "https://raw.githubusercontent.com"
INPUTS = {
    "parts.csv.gz": (
        f"{RAW}/in-rolls/electoral_rolls_assam_2026/46a5735c2c4a0ad707f17dfd3ec4a808d24c7d52/dataset/parts.csv.gz",
        "5feabf87713d3a3a5570729034caa0cd56b4a2eb5678cb4dc3494fec0df82835",
    ),
    "ac_rolls.csv": (
        f"{RAW}/Varnasr/INDIA-DATA/27420601035799664fe4768e4610fe6c78b1bbcd/data/assam/raw/ac_rolls.csv",
        "15133ea9b055ee5e4dba044046bee7f9d339ab935c2de299b07bb745339da72b",
    ),
    "assam2023_assembly_list.csv": (
        f"{RAW}/skthewimp/india-constituency-maps/efceae39d3922f04fc5ea91106b7b316bf8ddf8f/redelimited/assam2023_assembly_list.csv",
        "aa94928b6c87fe59943be4fb505437ce8d7ef54b4a9a3388c2887b251f4b4f7e",
    ),
}
IDS = set(range(1, 127))


def require(ok, message):
    if not ok:
        raise ValueError(message)


def read_table(path, id_column):
    with path.open(encoding="utf-8-sig", newline="") as source:
        rows = list(csv.DictReader(source))
    by_id = {int(row[id_column]): row for row in rows}
    require(len(rows) == len(IDS) and by_id.keys() == IDS, f"Invalid AC roster in {path.name}")
    return by_id


def load_sources(work, inputs):
    for name, (url, sha) in INPUTS.items():
        target = work / name
        if inputs:
            shutil.copyfile(inputs / name, target)
        else:
            with urllib.request.urlopen(url, timeout=90) as response, target.open("wb") as output:
                shutil.copyfileobj(response, output)
        require(hashlib.sha256(target.read_bytes()).hexdigest() == sha, f"Checksum mismatch for {name}")


def create_rows(work):
    parts = work / "parts.csv.gz"
    builder = Path(__file__).resolve().with_name("build-data.mjs")
    subprocess.run(["node", str(builder), str(parts)], cwd=work, check=True)
    verified = json.loads((work / "data/assam-2026.json").read_text(encoding="utf-8"))
    totals = {row["id"]: row for row in verified["constituencies"]}
    counts = {ac: [0, 0, 0] for ac in IDS}
    flagged = {ac: 0 for ac in IDS}
    with gzip.open(parts, "rt", encoding="utf-8-sig", newline="") as source:
        for part in csv.DictReader(source):
            ac = int(part["ac_no_file"])
            require(part["needs_review"] in ("true", "false"), "Unexpected review flag")
            flagged[ac] += int(part["needs_review"] == "true")
            bucket = counts[ac]
            for i, field in enumerate(("electors_male", "electors_female", "electors_third_gender")):
                bucket[i] += int(part[field])
    history = read_table(work / "ac_rolls.csv", "ac")
    roster = read_table(work / "assam2023_assembly_list.csv", "ac_no")
    rows = []
    for ac in sorted(IDS):
        h, r, base = history[ac], roster[ac], totals[ac]
        male, female, third = counts[ac]
        checks = dict(men_final=male, women_final=female, third_final=third,
                      total_final=base["total"], polling_stations=base["parts"])
        for key, value in checks.items():
            require(int(h[key]) == value, f"Published {key} differs from the parts archive in AC {ac}")
        for stage in ("2024", "draft", "final"):
            subtotal = sum(int(h[f"{sex}_{stage}"]) for sex in ("men", "women", "third"))
            require(subtotal == int(h[f"total_{stage}"]), f"Subtotals disagree in AC {ac}, {stage}")
        rows.append(dict(id=ac, name=h["ac_name"], localName=base["name"], district=h["district"],
                         pc=int(r["pc_no"]), pcName=r["pc_name"], parts=base["parts"], reviewParts=flagged[ac], total=base["total"],
                         male=male, female=female, third=third, final2024=int(h["total_2024"]),
                         draft2025=int(h["total_draft"]), draftMale=int(h["men_draft"]),
                         draftFemale=int(h["women_draft"])))
    for field, expected in dict(final2024=24301960, draft2025=25201624, total=24958139).items():
        require(sum(row[field] for row in rows) == expected, f"Statewide {field} total differs")
    require(len({row["district"] for row in rows}) == 35, "Unexpected district coverage")
    require({row["pc"] for row in rows} == set(range(1, 15)), "Unexpected parliamentary seat coverage")
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="Output JSON file")
    parser.add_argument("--inputs", type=Path, help="Offline directory containing the three originals named in INPUTS")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as scratch:
        work = Path(scratch)
        load_sources(work, args.inputs)
        rows = create_rows(work)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile("w", dir=args.output.parent, encoding="utf-8", delete=False) as target:
        try:
            json.dump(rows, target, ensure_ascii=False, indent=2)
            target.write("\n")
            target.close()
            os.replace(target.name, args.output)
        finally:
            Path(target.name).unlink(missing_ok=True)
    print(f"Wrote three reconciled snapshots for {len(rows)} constituencies to {args.output}")


if __name__ == "__main__":
    main()
