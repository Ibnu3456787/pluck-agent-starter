// x402 Challenge Inspector: see exactly what a paid call costs before paying.
//
//   node examples/x402-challenge.mjs
//   node examples/x402-challenge.mjs score-hook hook="Stop buying bitter matcha"
//
// Sends an unpaid request to /api/x402/* and decodes the PAYMENT-REQUIRED
// challenge (price in Base USDC, asset, network, payTo). Nothing is paid.

import { inspectX402Challenge } from "../src/pluck.mjs";

const tool = process.argv[2] ?? "domain-intel";
const params = {};
for (const arg of process.argv.slice(3)) {
  const eq = arg.indexOf("=");
  if (eq > 0) params[arg.slice(0, eq)] = arg.slice(eq + 1);
}
if (!Object.keys(params).length && tool === "domain-intel") params.domain = "plucklive.com";

const result = await inspectX402Challenge(tool, params);
console.log(`GET ${result.url}`);
console.log(`HTTP ${result.status} (402 = payment required, as expected)\n`);
console.log(JSON.stringify(result.paymentRequired ?? result.body, null, 2));
