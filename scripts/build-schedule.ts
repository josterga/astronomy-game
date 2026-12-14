/**
 * Write the nightly puzzle schedule for every latitude band to public/puzzles/<band>.json, using
 * the app's engine (loaded through Vite, which resolves its JSON and extensionless imports).
 * Usage: node scripts/build-schedule.ts [START_DATE NIGHTS]
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { runnerImport } from "vite";
import type * as Schedule from "../src/engine/schedule.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public", "puzzles");
const [start, nights] = process.argv.slice(2);

const { module: schedule } = await runnerImport<typeof Schedule>(join(root, "src", "engine", "schedule.ts"));
const schedules = schedule.allSchedules(start, nights ? Number(nights) : undefined);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
let bytes = 0;
for (const s of schedules) {
  const text = JSON.stringify(s);
  bytes += text.length;
  writeFileSync(join(out, `${s.band}.json`), text);
  const empty = s.nights.filter((n) => !n.guide).length;
  if (empty) console.log(`${s.band}: ${empty} of ${s.nights.length} nights without a puzzle`);
}
console.log(
  `public/puzzles/: ${schedules.length} bands, ${schedules[0]!.nights.length} nights from ${schedules[0]!.start}, ` +
    `${(bytes / 1024 / schedules.length).toFixed(0)} KB per band`,
);
