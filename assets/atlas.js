"use strict";
const { seats, map, revisions, mapSources } = ATLAS;
const $ = (selector) => document.querySelector(selector);
const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        ch
      ],
  );
const localeCodes = ["en", "as", "bn"];
let language = "en";
try {
  language = localStorage.getItem("aeo-language") || "en";
} catch {}
if (!localeCodes.includes(language)) language = "en";
const t = (key) => STRINGS[key][localeCodes.indexOf(language)];
const loc = () => ({ en: "en-IN", as: "as-IN", bn: "bn-IN" })[language];
const fmt = (n, digits = 0) =>
  n.toLocaleString(loc(), {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  });
const signed = (n) => (n < 0 ? "−" : n > 0 ? "+" : "") + fmt(Math.abs(n));
const dateLabel = (date) =>
  new Intl.DateTimeFormat(loc(), {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date + "T00:00:00Z"));
const sum = (rows, key) => rows.reduce((a, r) => a + r[key], 0);
const change = (row) => row.total - row.draft2025;
const glyphs = {
  overview:
    '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  revisions: '<path d="M3 18h18M4 13l5-4 4 3 7-8"/><path d="M16 4h4v4"/>',
  library: '<path d="M3 5h5v15H3zM10 5h4v15h-4zM16 6l4-1 3 14-4 1z"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  users:
    '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M15 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 4 5"/>',
  map: '<path d="m2.5 6 6-3 7 3 6-3v15l-6 3-7-3-6 3zM8.5 3v15m7-12v15"/>',
  layers: '<path d="m2 8 10-5 10 5-10 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  trend: '<path d="m3 6 7 7 4-4 7 8m-6 0h6v-6"/>',
  search: '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/>',
  reset: '<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m7 12 3.5 3.5L17 9"/>',
  alert: '<path d="m12 3 10 18H2zM12 9v4m0 3v.2"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  file: '<path d="M5 3h9l5 5v13H5zM14 3v5h5M8 13h8m-8 4h6"/>',
};
const icon = (key) =>
  '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">' +
  glyphs[key] +
  "</svg>";
const option = (v, label, selected) =>
  '<option value="' +
  esc(v) +
  '"' +
  (String(selected) === String(v) ? " selected" : "") +
  ">" +
  esc(label) +
  "</option>";
const external = (url, label) =>
  '<a class="source-link" href="' +
  esc(url) +
  '" target="_blank" rel="noopener noreferrer">' +
  esc(label) +
  "</a>";
const sourceLink = (id, label) =>
  external(revisions.sources[id].url, label || revisions.sources[id].publisher);
const downloadButton = (label, action, primary = false) =>
  '<button data-action="' +
  action +
  '" class="btn ' +
  (primary ? "dark" : "") +
  '">' +
  icon("download") +
  esc(label) +
  "</button>";
const introduction = (eyebrow, title, body, action = "") =>
  '<div class="intro"><div><div class="kicker">' +
  eyebrow +
  "</div><h1>" +
  title +
  "</h1><p>" +
  body +
  "</p></div>" +
  action +
  "</div>";
const head = (title, sub = "", control = "") =>
  '<div class="head"><div><h2>' +
  title +
  "</h2>" +
  (sub ? '<p class="sub">' + sub + "</p>" : "") +
  "</div>" +
  control +
  "</div>";
const state = {
  pc: 0,
  q: "",
  sort: "id",
  page: 0,
  zoom: 1,
  measure: "total",
  area: 0,
  from: "2025-12-27",
  to: "2026-02-10",
  flow: "sonitpur",
};
const routes = ["overview", "revisions", "library"];
const activePage = () =>
  routes.includes(location.hash.slice(1)) ? location.hash.slice(1) : "overview";
const totals = {
  total: sum(seats, "total"),
  parts: sum(seats, "parts"),
  draft: sum(seats, "draft2025"),
};
const getPC = (id) => map.features.find((f) => f.id === id);
const localPC = {
  1: ["কোকৰাঝাৰ", "কোকরাঝাড়"],
  2: ["ধুবুৰী", "ধুবড়ি"],
  3: ["বৰপেটা", "বরপেটা"],
  4: ["দৰং-ওদালগুৰি", "দরং-ওদালগুড়ি"],
  5: ["গুৱাহাটী", "গুয়াহাটি"],
  6: ["ডিফু", "ডিফু"],
  7: ["কৰিমগঞ্জ", "করিমগঞ্জ"],
  8: ["শিলচৰ", "শিলচর"],
  9: ["নগাঁও", "নগাঁও"],
  10: ["কাজিৰঙা", "কাজিরাঙা"],
  11: ["শোণিতপুৰ", "শোণিতপুর"],
  12: ["লখিমপুৰ", "লখিমপুর"],
  13: ["ডিব্ৰুগড়", "ডিব্রুগড়"],
  14: ["যোৰহাট", "যোরহাট"],
};
const pcName = (id) =>
  language === "en" ? getPC(id).name : localPC[id][language === "as" ? 0 : 1];
const areaRows = () =>
  state.pc ? seats.filter((s) => s.pc === state.pc) : seats;
const pcTotals = map.features.map((f) => {
  const r = seats.filter((s) => s.pc === f.id);
  return {
    id: f.id,
    total: sum(r, "total"),
    parts: sum(r, "parts"),
    net: sum(r, "total") - sum(r, "draft2025"),
    seats: r.length,
  };
});
const colors = ["#588f80", "#77ab92", "#9ac19c", "#b8d2a3", "#d5e3b3"];
const genderColors = ["#317b67", "#e1ac67", "#8e84a9"];
const finalDate = "2026-02-10";
const brand = (small) =>
  '<a class="brand" href="#overview"><img alt="" src="assets/mark.svg"><span>' +
  t("brand") +
  (small ? " " + t("observatory") : "<small>" + t("observatory") + "</small>") +
  "</span></a>";
function shell() {
  document.documentElement.lang = language;
  $("#skip").textContent = t("skip");
  const page = activePage();
  $("#mast").innerHTML =
    brand(false) +
    '<nav aria-label="' +
    esc(t("brand")) +
    '">' +
    routes
      .map(
        (r) =>
          '<a href="#' +
          r +
          '" ' +
          (page === r ? 'class="active" aria-current="page"' : "") +
          ">" +
          icon(r) +
          t(r) +
          "</a>",
      )
      .join("") +
    '</nav><label class="lang">' +
    icon("globe") +
    '<select id="language" aria-label="' +
    t("language") +
    '">' +
    ["English", "অসমীয়া", "বাংলা"]
      .map((s, i) => option(localeCodes[i], s, language))
      .join("") +
    "</select></label>";
  $("#footer").innerHTML =
    brand(true) +
    "<span>" +
    t("independent") +
    '</span><a href="#library">' +
    t("sources") +
    "</a>";
  $("#content").innerHTML =
    page === "overview"
      ? overview()
      : page === "revisions"
        ? historyPage()
        : libraryPage();
  document.title = t(page) + " · " + t("brand") + " " + t("observatory");
}
function metric(glyph, label, n, caption) {
  return (
    '<div class="metric"><div class="top"><span class="symbol">' +
    icon(glyph) +
    "</span>" +
    label +
    "</div><strong>" +
    n +
    "</strong><small>" +
    caption +
    "</small></div>"
  );
}
function overview() {
  return (
    introduction(
      t("snapshot") + " · " + dateLabel(finalDate),
      t("atlas"),
      t("intro"),
      downloadButton(t("export"), "export-all", true),
    ) +
    '<section class="metrics" aria-label="' +
    t("shadow") +
    '">' +
    metric("users", t("electors"), fmt(totals.total), t("statewide")) +
    metric(
      "map",
      t("assemblies"),
      fmt(seats.length),
      fmt(14) + " " + t("parliaments"),
    ) +
    metric("layers", t("parts"), fmt(totals.parts), t("partsCaption")) +
    metric(
      "trend",
      t("net"),
      signed(totals.total - totals.draft),
      t("sinceDraft") +
        " · −" +
        fmt((100 * (totals.draft - totals.total)) / totals.draft, 2) +
        "%",
    ) +
    "</section>" +
    '<div class="grid"><section class="panel">' +
    head(
      t("map"),
      t("mapSub"),
      '<select class="select" id="measure" aria-label="' +
        t("mapMetric") +
        '">' +
        option("total", t("electors"), state.measure) +
        option("parts", t("parts"), state.measure) +
        option("net", t("net"), state.measure) +
        "</select>",
    ) +
    '<div id="maparea">' +
    mapPanel() +
    '</div></section><section id="composition" class="panel composition">' +
    composition() +
    "</section></div>" +
    '<section id="explorer" class="panel tablepanel">' +
    head(
      t("explorer"),
      "",
      downloadButton(t("filterExport"), "export-filtered"),
    ) +
    '<div class="tools"><label class="search">' +
    icon("search") +
    '<input type="search" id="search" aria-label="' +
    t("search") +
    '" placeholder="' +
    t("search") +
    '" value="' +
    esc(state.q) +
    '"></label><select class="select" id="pc" aria-label="' +
    t("parliaments") +
    '">' +
    option(0, t("allPC"), state.pc) +
    map.features.map((f) => option(f.id, pcName(f.id), state.pc)).join("") +
    '</select><select id="sort" class="select" aria-label="' +
    t("sort") +
    '">' +
    [
      ["id", "numOrder"],
      ["total", "topRoll"],
      ["change", "byChange"],
      ["name", "alphabetical"],
    ]
      .map(([k, l]) => option(k, t(l), state.sort))
      .join("") +
    '</select></div><div id="seatlist">' +
    seatList() +
    "</div></section>"
  );
}
function mapPanel() {
  const values = pcTotals.map((r) => r[state.measure]);
  const min = Math.min(...values),
    max = Math.max(...values);
  const isChange = state.measure === "net";
  const palette = isChange
    ? ["#c27c63", "#dbab83", "#e3ddbb", "#9fc7a1", "#5c9d86"]
    : colors;
  const extent = Math.max(Math.abs(min), Math.abs(max));
  const low = isChange ? -extent : min,
    high = isChange ? extent : max;
  const color = (n) =>
    palette[
      Math.min(
        palette.length - 1,
        Math.floor(((n - low) / (high - low)) * palette.length),
      )
    ];
  const selected = state.pc ? getPC(state.pc) : null,
    z = state.zoom;
  const [cx, cy] = z > 1 && selected ? selected.anchor : [431, 294];
  const w = 1010 / z,
    h = 641 / z;
  const projection = [cx - w / 2, cy - h / 2, w, h].join(" ");
  const regions = map.features
    .map((f) => {
      const name = pcName(f.id),
        value = pcTotals.find((p) => p.id === f.id)[state.measure],
        desc =
          name +
          " · " +
          fmt(value) +
          " " +
          t(state.measure === "total" ? "electors" : state.measure);
      return (
        '<path class="region' +
        (state.pc === f.id ? " chosen" : "") +
        '" data-pc="' +
        f.id +
        '" tabindex="0" role="button" aria-pressed="' +
        (state.pc === f.id) +
        '" aria-label="' +
        esc(desc) +
        '" data-label="' +
        esc(desc) +
        '" d="' +
        f.path +
        '" fill="' +
        color(value) +
        '"/>'
      );
    })
    .join("");
  const labels = [1, 5, 8, 11, 13, 14]
    .map((id) => {
      const f = getPC(id),
        [x, y] = f.anchor;
      return (
        '<circle class="anchor" pointer-events="none" cx="' +
        x +
        '" cy="' +
        y +
        '" r="3.5"/><text x="' +
        (x + 8) +
        '" y="' +
        (y - 5) +
        '">' +
        esc(pcName(id)) +
        "</text>"
      );
    })
    .join("");
  const context = [
    ["bhutan", 130, 135],
    ["meghalaya", 115, 415],
    ["nagaland", 655, 350],
    ["arunachal", 437, 60],
  ]
    .map(
      ([k, x, y]) =>
        '<text class="neighbour" x="' +
        x +
        '" y="' +
        y +
        '">' +
        t(k) +
        "</text>",
    )
    .join("");
  const tool = (action, key, label, disabled = false) =>
    '<button data-action="' +
    action +
    '" aria-label="' +
    t(label) +
    '" title="' +
    t(label) +
    '" ' +
    (disabled ? "disabled" : "") +
    ">" +
    icon(key) +
    "</button>";
  const info = selected
    ? pcName(state.pc) + " · " + fmt(areaRows().length) + " " + t("seats")
    : "";
  return (
    '<div class="mapframe"><svg class="map" role="group" aria-label="' +
    t("map") +
    '" viewBox="' +
    projection +
    '">' +
    context +
    regions +
    labels +
    '</svg><div class="maptype"><i></i>' +
    t("stateIndia") +
    '</div><div class="compass" aria-label="' +
    t("north") +
    '">N<svg viewBox="0 0 12 22" aria-hidden="true"><path d="M6 0 11 19 6 15Z" fill="#eef7db"/><path d="M6 0 1 19 6 15Z" fill="#739b8e"/></svg></div><span class="maptip" id="tip" aria-live="polite">' +
    esc(info) +
    '</span><div class="maptools">' +
    tool("zoom-in", "plus", "zoomIn", z >= 2.5) +
    tool("zoom-out", "minus", "zoomOut", z <= 1) +
    tool("reset-map", "reset", "reset") +
    '</div></div><div class="mapinfo"><span class="key">' +
    (isChange ? signed(low) : fmt(low)) +
    ' <span class="ramp">' +
    palette.map((c) => '<i style="background:' + c + '"></i>').join("") +
    "</span> " +
    (isChange ? signed(high) : fmt(high)) +
    "</span><span>" +
    t("boundary") +
    "</span></div>"
  );
}
function composition() {
  const r = areaRows(),
    total = sum(r, "total"),
    keys = ["male", "female", "third"],
    counts = keys.map((k) => sum(r, k)),
    a = (100 * counts[0]) / total,
    b = (100 * (counts[0] + counts[1])) / total;
  return (
    head(t("composition"), state.pc ? esc(pcName(state.pc)) : t("gender")) +
    '<div class="donutbox"><div class="donut" role="img" aria-label="' +
    esc(keys.map((k, i) => t(k) + " " + fmt(counts[i])).join(", ")) +
    '" style="background:conic-gradient(' +
    genderColors[0] +
    " 0 " +
    a +
    "%, " +
    genderColors[1] +
    " " +
    a +
    "% " +
    b +
    "%, " +
    genderColors[2] +
    " " +
    b +
    '% 100%)"><div><b>' +
    fmt(total / (total >= 1e7 ? 1e7 : 1e5), 2) +
    "</b><span>" +
    t(total >= 1e7 ? "crore" : "lakh") +
    '</span></div></div></div><div class="legend">' +
    keys
      .map(
        (k, i) =>
          '<div class="row"><span class="key"><i class="swatch" style="background:' +
          genderColors[i] +
          '"></i>' +
          t(k) +
          "</span><b>" +
          fmt(counts[i]) +
          "</b><small>" +
          fmt((100 * counts[i]) / total, k === "third" ? 3 : 2) +
          "%</small></div>",
      )
      .join("") +
    "</div>"
  );
}
function normalized(s) {
  return String(s)
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[০-৯]/g, (c) => String(c.charCodeAt(0) - 0x9e6))
    .trim();
}
function filtered() {
  const query = normalized(state.q);
  const rows = areaRows().filter((r) =>
    [r.id, r.name, r.localName, r.district, r.pcName, pcName(r.pc)].some((x) =>
      normalized(x).includes(query),
    ),
  );
  const sorter = {
    id: (a, b) => a.id - b.id,
    total: (a, b) => b.total - a.total,
    change: (a, b) => change(a) - change(b),
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return rows.sort(sorter[state.sort]);
}
const cellHead = (label, numeric = false) =>
  '<th scope="col"' + (numeric ? ' class="num"' : "") + ">" + label + "</th>";
const seatButton = (r) =>
  '<button class="openrow" data-seat="' +
  r.id +
  '">' +
  esc(r.name) +
  "</button>";
function seatList() {
  const rows = filtered(),
    pageSize = 8,
    last = Math.max(0, Math.ceil(rows.length / pageSize) - 1);
  state.page = Math.min(state.page, last);
  if (!rows.length)
    return (
      '<div class="empty" role="status">' +
      t("empty") +
      ' <button class="smallbtn" data-action="clear">' +
      t("clear") +
      "</button></div>"
    );
  const start = state.page * pageSize,
    excerpt = rows.slice(start, start + pageSize);
  return (
    '<div class="tablewrap"><table><thead><tr>' +
    cellHead(t("number")) +
    cellHead(t("seat")) +
    cellHead(t("district")) +
    cellHead(t("electors"), true) +
    cellHead(t("net"), true) +
    "</tr></thead><tbody>" +
    excerpt
      .map(
        (r) =>
          '<tr><td class="code">' +
          fmt(r.id) +
          "</td><td>" +
          seatButton(r) +
          "</td><td>" +
          esc(r.district) +
          '</td><td class="num">' +
          fmt(r.total) +
          '</td><td class="num">' +
          signed(change(r)) +
          "</td></tr>",
      )
      .join("") +
    '</tbody></table></div><div class="pagefoot"><span role="status">' +
    fmt(start + 1) +
    "–" +
    fmt(start + excerpt.length) +
    " " +
    t("of") +
    " " +
    fmt(rows.length) +
    '</span><div class="actions compact">' +
    ["before", "next"]
      .map(
        (k, i) =>
          '<button class="smallbtn" data-action="' +
          k +
          '" ' +
          ((i ? state.page === last : !state.page) ? "disabled" : "") +
          ">" +
          t(k) +
          "</button>",
      )
      .join("") +
    "</div></div>"
  );
}
function redrawMap() {
  $("#maparea").innerHTML = mapPanel();
  $("#composition").innerHTML = composition();
  $("#pc").value = state.pc;
  $("#seatlist").innerHTML = seatList();
}
function selectPC(id) {
  state.pc = id;
  state.page = 0;
  redrawMap();
}
const fullFields = {
  "2024-02-08": "final2024",
  "2025-12-27": "draft2025",
  "2026-02-10": "total",
};
const mirror =
  "https://github.com/Varnasr/INDIA-DATA/tree/27420601035799664fe4768e4610fe6c78b1bbcd/data/assam/raw/sources";
function observations(id) {
  if (!id) return revisions.stateSnapshots;
  const seat = seats.find((r) => r.id === id);
  return revisions.stateSnapshots.flatMap((s) => {
    if (fullFields[s.date])
      return [{ ...s, total: seat[fullFields[s.date]], url: mirror }];
    const supplemental = revisions.acSnapshots.find((a) => a.date === s.date),
      row = supplemental?.rows.find((r) => r.id === id);
    return row ? [{ ...s, total: row.total, source: supplemental.source }] : [];
  });
}
const snapLabel = (s) => dateLabel(s.date) + " · " + t(s.stage);
function ensureDates() {
  const obs = observations(state.area);
  if (!obs.some((s) => s.date === state.from && s.date < obs.at(-1).date))
    state.from = obs[0].date;
  if (!obs.some((s) => s.date === state.to && s.date > state.from))
    state.to = obs.find((s) => s.date > state.from).date;
  return obs;
}
function historyPage() {
  const obs = ensureDates(),
    earlier = obs.find((s) => s.date === state.from),
    later = obs.find((s) => s.date === state.to),
    diff = later.total - earlier.total;
  const field = (key, label, opts) =>
    '<label class="field">' +
    t(label) +
    '<select class="select" id="' +
    key +
    '">' +
    opts +
    "</select></label>";
  const dates = (list, chosen) =>
    list.map((s) => option(s.date, snapLabel(s), chosen)).join("");
  const areaOptions =
    option(0, t("allState"), state.area) +
    seats
      .map((s) => option(s.id, fmt(s.id) + " · " + s.name, state.area))
      .join("");
  const ref = (s, label) =>
    s.url ? external(s.url, label) : sourceLink(s.source, label);
  return (
    introduction(t("prevData"), t("history"), t("historyIntro")) +
    '<div class="history"><section class="panel padded"><h2>' +
    t("compare") +
    '</h2><div class="controls">' +
    field("area", "scope", areaOptions) +
    '</div><div class="controls">' +
    field("from", "start", dates(obs.slice(0, -1), state.from)) +
    field(
      "to",
      "end",
      dates(
        obs.filter((s) => s.date > state.from),
        state.to,
      ),
    ) +
    '</div><div class="change"><span>' +
    t("net") +
    "</span><b>" +
    signed(diff) +
    '</b></div><div class="barrows">' +
    [earlier, later]
      .map(
        (s) =>
          '<div class="barrow"><div class="row"><span>' +
          snapLabel(s) +
          "</span><b>" +
          fmt(s.total) +
          '</b></div><div class="bar"><i style="width:' +
          (100 * s.total) / Math.max(earlier.total, later.total) +
          '%"></i></div></div>',
      )
      .join("") +
    '</div><p class="note" style="margin-top:15px">' +
    t("netNote") +
    '</p><div class="actions space">' +
    ref(earlier, t("start")) +
    ref(later, t("end")) +
    '</div></section><section class="panel">' +
    head(
      t("dated"),
      state.area ? esc(seats[state.area - 1].name) : t("allState"),
    ) +
    '<div class="tablewrap"><table><thead><tr>' +
    cellHead(t("period")) +
    cellHead(t("electors"), true) +
    "</tr></thead><tbody>" +
    obs
      .map(
        (s) =>
          "<tr><td>" +
          ref(s, snapLabel(s)) +
          '</td><td class="num">' +
          fmt(s.total) +
          "</td></tr>",
      )
      .join("") +
    "</tbody></table></div></section></div>" +
    flowPanel()
  );
}
function flowPanel() {
  const local = state.flow === "sonitpur",
    district = revisions.acFlows[0],
    whole = revisions.stateFlows[0];
  const items = local ? district.rows : [whole],
    source = local ? district.source : whole.source;
  const selector =
    '<select id="flow" class="select" aria-label="' +
    t("period") +
    '">' +
    option("sonitpur", t("sonitpur"), state.flow) +
    option("assam", t("novflow"), state.flow) +
    "</select>";
  return (
    '<section class="panel tablepanel">' +
    head(t("movements"), "", selector) +
    '<div class="tablewrap"><table><thead><tr>' +
    cellHead(t("scope")) +
    cellHead(t("added"), true) +
    cellHead(t("deleted"), true) +
    "</tr></thead><tbody>" +
    items
      .map(
        (r) =>
          "<tr><td>" +
          (local ? seatButton(r) : t("allState")) +
          '</td><td class="num">' +
          fmt(r.added) +
          '</td><td class="num">' +
          fmt(r.deleted) +
          "</td></tr>",
      )
      .join("") +
    '</tbody></table></div><div class="padded"><p class="note">' +
    (local
      ? t("flowCoverage")
      : dateLabel(whole.from) + " – " + dateLabel(whole.to)) +
    "</p>" +
    sourceLink(source) +
    ' · <a class="source-link" href="#library">' +
    t("seeQuality") +
    "</a></div></section>"
  );
}
function report(iconName, title, details, link = "") {
  return (
    '<div class="reportrow">' +
    icon(iconName) +
    "<div><h3>" +
    t(title) +
    "</h3><p>" +
    t(details) +
    "</p>" +
    link +
    "</div></div>"
  );
}
function libraryPage() {
  const card = (title, description, links) =>
    '<article class="sourcecard"><h3>' +
    title +
    "</h3><p>" +
    description +
    '</p><div class="actions">' +
    links +
    "</div></article>";
  return (
    introduction(
      t("sources") + " / " + t("quality"),
      t("dataDesk"),
      t("deskIntro"),
    ) +
    '<div class="librarygrid"><section><h2 class="sectionhead">' +
    t("files") +
    '</h2><div class="sourcerows">' +
    card(
      t("seatFile"),
      t("seatFileNote"),
      downloadButton("CSV", "export-all") +
        '<a class="btn" download href="data/constituencies.json">JSON</a>',
    ) +
    card(
      t("revisionFile"),
      t("revisionFileNote"),
      '<a class="btn" download href="data/revisions.json">' +
        icon("download") +
        "JSON</a>",
    ) +
    '<p class="notice">' +
    t("privacy") +
    "</p></div></section>" +
    '<section><h2 class="sectionhead">' +
    t("quality") +
    '</h2><div class="panel padded">' +
    report("check", "arithmetic", "arithmeticNote") +
    report("file", "sourceAudit", "reviewDetail") +
    report("alert", "discrepancy", "discrepancyNote", sourceLink("deo26")) +
    report("alert", "scopeNote", "scopeDetail") +
    report(
      "map",
      "boundaries",
      "boundaryNote",
      external(mapSources.order, t("order")),
    ) +
    "</div></section></div>" +
    '<h2 class="sectionhead">' +
    t("published") +
    '</h2><div class="sourcerows">' +
    card(
      t("primary"),
      "Chief Electoral Officer, Assam · Varna Sri Raman / ImpactMojo, Off the Roll (CC BY 4.0) · in-rolls",
      external(mirror, t("pdfMirror")) +
        external(
          "https://github.com/Varnasr/INDIA-DATA/blob/27420601035799664fe4768e4610fe6c78b1bbcd/data/assam/raw/ac_rolls.csv",
          "Off the Roll",
        ) +
        external(
          "https://github.com/in-rolls/electoral_rolls_assam_2026/tree/46a5735c2c4a0ad707f17dfd3ec4a808d24c7d52",
          "in-rolls",
        ),
    ) +
    card(
      t("geography"),
      "Shijith P. K. · The Unlicense",
      external(mapSources.source, t("mapData")) +
        external(mapSources.crosswalk, t("register")) +
        external(mapSources.order, t("order")),
    ) +
    card(
      t("revisionFile"),
      t("revisionFileNote"),
      Object.keys(revisions.sources)
        .map((k) => sourceLink(k))
        .join(""),
    ) +
    '</div><p class="space"><a href="aggregate-import.html">' +
    t("fileTool") +
    "</a></p>"
  );
}
function openDetail(id) {
  const s = seats.find((s) => s.id === id);
  if (!s) return;
  const g = revisions.acFlows[0].rows.find((r) => r.id === id);
  const row = (k, v) =>
    '<div class="row"><span>' + k + "</span><b>" + v + "</b></div>";
  $("#detail").innerHTML =
    '<div class="head"><div><p class="kicker">' +
    t("assemblyProfile") +
    " · " +
    fmt(s.id) +
    "</p><h2>" +
    esc(s.name) +
    '</h2></div><button class="smallbtn" data-action="close" aria-label="' +
    t("close") +
    '">' +
    icon("close") +
    '</button></div><div class="padded"><p class="sub">' +
    esc(s.district) +
    " · " +
    esc(pcName(s.pc)) +
    " (" +
    t("parliaments") +
    ")</p>" +
    observations(id)
      .map((o) => row(snapLabel(o), fmt(o.total)))
      .join("") +
    row(t("net") + " · " + t("sinceDraft"), signed(change(s))) +
    row(t("parts") + " · " + dateLabel(finalDate), fmt(s.parts)) +
    row(t("reviewParts"), fmt(s.reviewParts)) +
    '<h3 class="sectionhead">' +
    t("movements") +
    "</h3>" +
    (g
      ? row(t("added"), fmt(g.added)) +
        row(t("deleted"), fmt(g.deleted)) +
        sourceLink("deo26")
      : '<p class="sub">' + t("unknown") + "</p>") +
    '<div class="actions space"><button class="btn dark" data-compare="' +
    id +
    '">' +
    t("compareSeat") +
    "</button>" +
    external(mirror, t("pdfMirror")) +
    "</div></div>";
  $("#detail").showModal();
}
function exportCSV(rows) {
  const columns = [
    "ac_no",
    "constituency",
    "district_2026",
    "pc_no",
    "lok_sabha",
    "general_electors_2024_02_08",
    "general_electors_2025_12_27",
    "general_electors_2026_02_10",
    "net_change_dec_to_feb",
    "roll_parts_2026_02_10",
    "parts_flagged_for_extraction_review",
    "male_2026_02_10",
    "female_2026_02_10",
    "third_gender_2026_02_10",
    "sr2026_reported_additions",
    "sr2026_reported_deletions",
  ];
  const quote = (v) =>
    typeof v === "number"
      ? String(v)
      : '"' + String(v ?? "").replaceAll('"', '""') + '"';
  const records = rows.map((s) => {
    const f = revisions.acFlows[0].rows.find((f) => f.id === s.id);
    return [
      s.id,
      s.name,
      s.district,
      s.pc,
      s.pcName,
      s.final2024,
      s.draft2025,
      s.total,
      change(s),
      s.parts,
      s.reviewParts,
      s.male,
      s.female,
      s.third,
      f?.added,
      f?.deleted,
    ]
      .map(quote)
      .join(",");
  });
  const blob = new Blob(
    ["\uFEFF" + [columns.join(","), ...records].join("\r\n") + "\r\n"],
    { type: "text/csv;charset=utf-8" },
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "assam-assembly-rolls-" + rows.length + "-seats.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$("#skip").addEventListener("click", (e) => {
  e.preventDefault();
  $("#content").focus();
});
document.addEventListener("input", (e) => {
  if (e.target.id === "search") {
    state.q = e.target.value;
    state.page = 0;
    $("#seatlist").innerHTML = seatList();
  }
});
document.addEventListener("change", (e) => {
  const el = e.target;
  if (el.id === "language") {
    language = el.value;
    try {
      localStorage.setItem("aeo-language", language);
    } catch {}
    shell();
    $("#language").focus();
    return;
  }
  if (el.id === "pc") {
    selectPC(Number(el.value));
    return;
  }
  if (el.id === "measure") {
    state.measure = el.value;
    redrawMap();
    return;
  }
  if (el.id === "sort") {
    state.sort = el.value;
    state.page = 0;
    $("#seatlist").innerHTML = seatList();
    return;
  }
  if (["area", "from", "to", "flow"].includes(el.id)) {
    state[el.id] = el.id === "area" ? Number(el.value) : el.value;
    $("#content").innerHTML = historyPage();
    $("#" + el.id).focus();
  }
});
document.addEventListener("click", (e) => {
  const el = e.target.closest(
    "[data-action],[data-pc],[data-seat],[data-compare]",
  );
  if (!el) return;
  if (el.dataset.pc) {
    selectPC(Number(el.dataset.pc));
    return;
  }
  if (el.dataset.seat) {
    openDetail(Number(el.dataset.seat));
    return;
  }
  if (el.dataset.compare) {
    state.area = Number(el.dataset.compare);
    state.from = "2025-12-27";
    state.to = finalDate;
    $("#detail").close();
    if (activePage() === "revisions") shell();
    else location.hash = "revisions";
    window.scrollTo(0, 0);
    return;
  }
  const a = el.dataset.action;
  if (a === "close") $("#detail").close();
  if (a === "export-all") exportCSV(seats);
  if (a === "export-filtered") exportCSV(filtered());
  if (a === "before" || a === "next") {
    state.page += a === "next" ? 1 : -1;
    $("#seatlist").innerHTML = seatList();
    $("#seatlist [data-action='" + a + "']:not(:disabled)")?.focus();
  }
  if (a === "clear") {
    state.q = "";
    state.pc = 0;
    state.page = 0;
    shell();
    $("#search").focus();
  }
  if (a === "reset-map") {
    state.zoom = 1;
    selectPC(0);
  }
  if (a === "zoom-in" || a === "zoom-out") {
    state.zoom = Math.max(
      1,
      Math.min(2.5, state.zoom + (a === "zoom-in" ? 0.5 : -0.5)),
    );
    redrawMap();
    $("#maparea [data-action='" + a + "']:not(:disabled)")?.focus();
  }
});
document.addEventListener("keydown", (e) => {
  if (e.target.matches("[data-pc]") && ["Enter", " "].includes(e.key)) {
    e.preventDefault();
    const id = e.target.dataset.pc;
    selectPC(Number(id));
    document.querySelector('[data-pc="' + id + '"]').focus();
  }
});
for (const event of ["pointerover", "focusin"])
  document.addEventListener(event, (e) => {
    if (e.target.dataset?.label && $("#tip"))
      $("#tip").textContent = e.target.dataset.label;
  });
for (const event of ["pointerout", "focusout"])
  document.addEventListener(event, (e) => {
    if (e.target.dataset?.label && $("#tip"))
      $("#tip").textContent = state.pc
        ? pcName(state.pc) + " · " + fmt(areaRows().length) + " " + t("seats")
        : "";
  });
window.addEventListener("hashchange", () => {
  if ($("#detail").open) $("#detail").close();
  shell();
  window.scrollTo(0, 0);
  $("#content").focus({ preventScroll: true });
});
shell();
