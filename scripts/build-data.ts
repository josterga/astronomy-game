/**
 * Build the app's compact sky assets from the d3-celestial copy, the IAU star names, and the curated type labels,
 * check the written card-back facts in content/facts.yaml, and list the time-zone cities from tzdb's zone.tab.
 * Usage: node scripts/build-data.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkFacts } from "./facts.ts";
import { parseZoneTab } from "./places.ts";
import { buildSkyData, parseTypes, type SkySources } from "./sky-data.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const d3 = join(root, "research", "engine-spike", "data");
const out = join(root, "src", "data", "generated", "sky.json");

const json = (name: string) => JSON.parse(readFileSync(join(d3, name), "utf8"));
const src: SkySources = {
  stars: json("stars.6.json"),
  starnames: json("starnames.json"),
  constellations: json("constellations.json"),
  lines: json("constellations.lines.json"),
  iauNames: readFileSync(join(d3, "IAU-CSN.txt"), "utf8"),
};
const types = parseTypes(readFileSync(join(root, "docs", "constellation-types.md"), "utf8"));

const { data, report } = buildSkyData(src, types);
const text = JSON.stringify(data);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, text);

const bvByName = new Map<string, number>();
for (const [hip, , , , bv] of data.stars) if (bv !== null && data.names[hip]) bvByName.set(data.names[hip], bv);
const facts = checkFacts(
  readFileSync(join(root, "content", "facts.yaml"), "utf8"),
  new Set(data.pool.map((c) => c.id)),
  bvByName,
);
const factsOut = join(dirname(out), "facts.json");
writeFileSync(factsOut, JSON.stringify(facts));
console.log(`${factsOut.slice(root.length + 1)}: written facts for ${Object.keys(facts).length} constellations`);

const places = parseZoneTab(readFileSync(join(d3, "zone.tab"), "utf8"));
const placesOut = join(dirname(out), "places.json");
writeFileSync(placesOut, JSON.stringify(places));
console.log(`${placesOut.slice(root.length + 1)}: ${places.length} time-zone cities`);

const unmatched = Object.entries(report.unmatched).map(([id, n]) => `${id} ${n}`);
console.log(
  `${out.slice(root.length + 1)}: ${(text.length / 1024).toFixed(0)} KB, ${data.stars.length} stars, ` +
    `${data.pool.length} pool + ${data.others.length} other constellations`,
);
if (unmatched.length) console.log(`vertices with no catalogue star: ${unmatched.join(", ")}`);
