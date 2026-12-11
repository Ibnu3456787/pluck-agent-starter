// Offline smoke tests: validate the client against the real sample payloads
// captured from plucklive.com (samples/*.json). No network, no key needed.
//
//   npm test
//
// Set PLUCK_LIVE=1 to also run one live preview call and validate its shape.

import { readFile } from "node:fs/promises";
import { assertDomainIntelShape, assertScoreHookShape, scoreHook } from "../src/pluck.mjs";

let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`ok - ${name}`);
  } catch (err) {
    console.error(`FAIL - ${name}: ${err.message}`);
    process.exitCode = 1;
  }
}

async function sample(name) {
  return JSON.parse(await readFile(new URL(`../samples/${name}.json`, import.meta.url), "utf8"));
}

const score = await sample("score-hook");
check("score-hook sample has a valid shape", () => assertScoreHookShape(score));
check("score-hook probabilities cover buckets 0-3", () => {
  for (const k of ["0", "1", "2", "3"]) {
    if (typeof score.probabilities?.[k] !== "number") throw new Error(`missing bucket ${k}`);
  }
});

const dns = await sample("domain-intel");
check("domain-intel sample has a valid shape", () => assertDomainIntelShape(dns));
check("domain-intel sample names its domain", () => {
  if (!dns.domain.includes(".")) throw new Error(`unexpected domain ${dns.domain}`);
});

const md = await sample("url-markdown");
check("url-markdown sample carries markdown + word count", () => {
  if (typeof md.markdown !== "string" || md.markdown.length === 0) throw new Error("empty markdown");
  if (typeof md.wordCount !== "number") throw new Error("missing wordCount");
});

const seo = await sample("seo-meta-audit");
check("seo-meta-audit sample has score + fixes", () => {
  if (typeof seo.seoGeoScore !== "number") throw new Error("missing seoGeoScore");
  if (!Array.isArray(seo.fixes)) throw new Error("fixes must be an array");
});

const product = await sample("shopify-extract");
check("shopify-extract sample has title + facts", () => {
  if (!product.title) throw new Error("missing title");
  if (!Array.isArray(product.facts)) throw new Error("facts must be an array");
});

const email = await sample("email-verify");
check("email-verify sample has verdict + score", () => {
  if (typeof email.verdict !== "string") throw new Error("missing verdict");
  if (typeof email.score !== "number") throw new Error("missing score");
});

if (process.env.PLUCK_LIVE === "1") {
  const live = await scoreHook("Stop buying bitter matcha");
  check("live score-hook call returns a valid shape", () => assertScoreHookShape(live));
}

console.log(`\n${passed} checks passed`);
if (process.exitCode) process.exit(process.exitCode);
