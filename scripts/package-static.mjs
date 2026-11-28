import { copyFile, cp, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import "./build-atlas.mjs";
const root = new URL("../", import.meta.url);
const output = new URL("dist/", root);
await mkdir(output, { recursive: true });
for (const name of ["assets", "data"]) {
  await cp(new URL(name, root), new URL(name, output), { recursive: true });
}
for (const file of ["index.html", "aggregate-import.html", "DATA-SOURCES.md"]) {
  await copyFile(new URL(file, root), new URL(file, output));
}
console.log("Static atlas ready at", fileURLToPath(output));
