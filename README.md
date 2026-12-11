# Pluck Agent Starter

A zero-dependency Node.js starter kit for [Pluck](https://plucklive.com) — 23 ecommerce & TikTok Shop APIs built for AI agents. Score TikTok hooks, snapshot any store, audit SEO/GEO readiness, and inspect x402 pay-per-call pricing, all from plain `fetch`. No API key needed to start: the examples run against Pluck's free preview routes.

**Built as an open-source example for a Pluck Taskmarket bounty.**

- Pluck home: https://plucklive.com
- Pluck for agents (API + MCP docs): https://plucklive.com/agents

## Use Pluck inside Claude Code / Cursor (MCP)

Pluck's official MCP server (`com.plucklive/pluck`, 23 tools) installs in one line:

```bash
claude mcp add --transport http pluck https://plucklive.com/api/mcp
```

Or paste into Claude Desktop / Cursor / Codex:

```json
{
  "mcpServers": {
    "pluck": {
      "url": "https://plucklive.com/api/mcp"
    }
  }
}
```

## Run the examples (Node >= 18, no install step)

```bash
git clone https://github.com/Ibnu3456787/pluck-agent-starter.git
cd pluck-agent-starter

npm run demo:hooks    # rank 4 TikTok hooks with live scores
npm run demo:store    # product + SEO/GEO + DNS snapshot of a store URL
npm run demo:x402     # decode an x402 payment challenge without paying
npm test              # offline smoke tests against captured live samples
```

### Real output (captured 2026-12-11)

`node examples/hook-lab.mjs`:

```text
Ranked hooks (live scores from plucklive.com):

1. [2.34 · viral] I tested the $5 serum everyone is lying about
2. [2.00 · strong] Three ingredients your moisturizer should never have
3. [1.83 · strong] POV: your skincare routine is why your skin is angry
4. [1.62 · strong] Stop buying bitter matcha

Winner: "I tested the $5 serum everyone is lying about" (2.34)
```

`node examples/store-snapshot.mjs https://plucklive.com/for/skincare`:

```text
Store snapshot for https://plucklive.com/for/skincare

Product : Pluck for Skincare & Serums | Interactive AI TikTok Shop Host — Plucklive
Price   : 0 USD
Facts   : 24/7 AI video hosts that answer skincare ingredient questions live. Paste any Shopify or TikTok Shop URL to launch a grounded AI voice host and export 9:16 TikTok MP4 videos.
SEO/GEO : 86/100 (grade B)
  fix: Set meta description to 90-170 chars (currently 174).
Domain  : plucklive.com · security 50/100 · SPF no · DMARC no
```

Full JSON payloads from these live runs are in [`samples/`](samples/) — including the decoded x402 challenge showing `domain-intel` costs 2000 base units (0.002 USDC) on Base (`eip155:8453`).

## What's inside

| Path | What it does |
| --- | --- |
| `src/pluck.mjs` | Client for the preview/keyed routes + `inspectX402Challenge()` + shape validators |
| `examples/hook-lab.mjs` | Scores and ranks TikTok opening hooks (`score-hook`) |
| `examples/store-snapshot.mjs` | Chains `shopify-extract` + `seo-meta-audit` + `domain-intel` for one URL |
| `examples/x402-challenge.mjs` | Decodes the `PAYMENT-REQUIRED` challenge of any `/api/x402/*` tool |
| `samples/` | Real JSON captured from plucklive.com on 2026-12-11 |
| `test/smoke.mjs` | Offline shape tests over the samples (`PLUCK_LIVE=1` adds a live call) |

Client functions: `scoreHook`, `domainIntel`, `urlMarkdown`, `seoMetaAudit`, `shopifyExtract`, `emailVerify`, `githubRepo`, `classifyIntent`, `rankHooks`, `inspectX402Challenge`.

## Keys, limits, and paying per call

- **Unkeyed preview** (`/api/v1/*`): works immediately, small daily allowance.
- **Free trial key**: 100 calls/day for 30 days — mint one and set `PLUCK_KEY`:

  ```bash
  curl -s -X POST "https://plucklive.com/api/keys/free" \
    -H "Content-Type: application/json" -d '{"email":"you@brand.com"}'
  PLUCK_KEY=plk1... npm run demo:hooks
  ```

- **x402 pay-per-call** (`/api/x402/*`): $0.002–$0.25 per call in Base USDC, no key or subscription. Run `npm run demo:x402` to see the exact price/asset/payee for any tool before wiring a payment client such as `@x402/fetch`.

## Notes

- Scores come from Pluck's live engines (e.g. `gemini-decision-1` for hooks) and can drift between calls; the samples are point-in-time captures.
- This repo is an independent example, not affiliated with Pluck. Endpoint behavior and pricing are Pluck's; see https://plucklive.com/agents for the authoritative list.

## License

MIT — see [LICENSE](LICENSE).
