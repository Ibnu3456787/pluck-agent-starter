// Hook Lab: score several TikTok opening hooks live and rank them.
//
//   node examples/hook-lab.mjs
//   node examples/hook-lab.mjs "Your hook here" "Another hook"
//
// Uses the free preview route (unkeyed). Set PLUCK_KEY for higher limits.
// Captured output from a real run lives in samples/hook-lab-run.json.

import { rankHooks } from "../src/pluck.mjs";

const defaults = [
  "Stop buying bitter matcha",
  "POV: your skincare routine is why your skin is angry",
  "I tested the $5 serum everyone is lying about",
  "Three ingredients your moisturizer should never have",
];

const hooks = process.argv.slice(2).length ? process.argv.slice(2) : defaults;

const ranked = await rankHooks(hooks);

console.log("Ranked hooks (live scores from plucklive.com):\n");
for (const [i, r] of ranked.entries()) {
  console.log(`${i + 1}. [${r.score.toFixed(2)} · ${r.verdict}] ${r.hook}`);
}
console.log(`\nWinner: "${ranked[0].hook}" (${ranked[0].score.toFixed(2)})`);
console.log(JSON.stringify(ranked, null, 2));
