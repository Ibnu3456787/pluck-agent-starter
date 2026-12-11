// Store Snapshot: one URL in, a grounded mini-dossier out.
//
//   node examples/store-snapshot.mjs https://plucklive.com/for/skincare
//
// Chains three live Pluck tools: shopify-extract (product facts),
// seo-meta-audit (SEO/GEO score + fixes), domain-intel (DNS/email posture).

import { domainIntel, seoMetaAudit, shopifyExtract } from "../src/pluck.mjs";

const target = process.argv[2] ?? "https://plucklive.com/for/skincare";
const domain = new URL(target).hostname;

const [product, seo, dns] = await Promise.all([
  shopifyExtract(target),
  seoMetaAudit(target),
  domainIntel(domain),
]);

console.log(`Store snapshot for ${target}\n`);
console.log(`Product : ${product.title ?? "(untitled)"} — ${product.brand ?? "unknown brand"}`);
console.log(`Price   : ${product.priceUsd ?? "?"} ${product.currency ?? ""}`.trimEnd());
console.log(`Facts   : ${(product.facts ?? []).join(" ")}`);
console.log(`SEO/GEO : ${seo.seoGeoScore}/100 (grade ${seo.grade})`);
for (const fix of (seo.fixes ?? []).slice(0, 3)) console.log(`  fix: ${fix}`);
console.log(`Domain  : ${dns.domain} · security ${dns.securityScore}/100 · SPF ${dns.hasSpf ? "yes" : "no"} · DMARC ${dns.hasDmarc ? "yes" : "no"}`);

console.log("\nFull JSON:\n");
console.log(JSON.stringify({ target, product, seo, dns }, null, 2));
