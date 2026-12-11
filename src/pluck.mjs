// Pluck API client — zero dependencies, Node >= 18 (built-in fetch).
//
// Pluck (https://plucklive.com) exposes 23 ecommerce / TikTok Shop APIs for
// AI agents three ways:
//   1. Free preview:  GET https://plucklive.com/api/v1/<tool>?...   (unkeyed, rate-limited)
//   2. Free/Pro key:  same /api/v1/* routes with header `x-pluck-key: <key>`
//   3. x402 pay-per-call: GET https://plucklive.com/api/x402/<tool>?... (Base USDC)
//
// This client wraps the preview routes, adds the key automatically when
// PLUCK_KEY is set, and can inspect an x402 payment challenge without paying.

export const BASE = "https://plucklive.com";

export class PluckError extends Error {
  constructor(status, body, url) {
    super(`Pluck request failed (${status}) for ${url}: ${String(body).slice(0, 300)}`);
    this.name = "PluckError";
    this.status = status;
    this.body = body;
    this.url = url;
  }
}

function buildUrl(path, params = {}) {
  const url = new URL(path, BASE);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }
  return url;
}

async function request(path, { params, method = "GET", body, key = process.env.PLUCK_KEY } = {}) {
  const url = buildUrl(path, params);
  const headers = { accept: "application/json" };
  if (key) headers["x-pluck-key"] = key;
  if (body !== undefined) headers["content-type"] = "application/json";
  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  if (!res.ok) throw new PluckError(res.status, text, url.toString());
  return data;
}

// --- Preview / keyed tools (GET /api/v1/*) ---------------------------------

/** Score a TikTok opening hook (0-3 retention score + verdict). */
export function scoreHook(hook, opts) {
  return request("/api/v1/score-hook", { ...opts, params: { hook } });
}

/** DNS / SPF / DMARC / HTTPS posture for a domain. */
export function domainIntel(domain, opts) {
  return request("/api/v1/domain-intel", { ...opts, params: { domain } });
}

/** Clean Markdown + title/price/JSON-LD extraction for any URL. */
export function urlMarkdown(url, opts) {
  return request("/api/v1/url-markdown", { ...opts, params: { url } });
}

/** Technical SEO + AI/GEO readiness audit (score 0-100). */
export function seoMetaAudit(url, opts) {
  return request("/api/v1/seo-meta-audit", { ...opts, params: { url } });
}

/** Deterministic product extraction from a Shopify/store URL. */
export function shopifyExtract(url, opts) {
  return request("/api/v1/shopify-extract", { ...opts, params: { url } });
}

/** Email syntax + MX + disposable/role verification. */
export function emailVerify(email, opts) {
  return request("/api/v1/email-verify", { ...opts, params: { email } });
}

/** Public GitHub repo summary (stars, forks, license, latest release). */
export function githubRepo(repo, opts) {
  return request("/api/v1/github-repo", { ...opts, params: { repo } });
}

/** Classify a shopper comment/DM intent (POST). */
export function classifyIntent(text, opts) {
  return request("/api/v1/classify-intent", { ...opts, method: "POST", body: { text } });
}

// --- x402 -------------------------------------------------------------------

/**
 * Inspect the x402 v2 payment challenge for a tool WITHOUT paying.
 * Returns { status, paymentRequired } where paymentRequired is the decoded
 * PAYMENT-REQUIRED header (price, asset, network, payTo) when present.
 */
export async function inspectX402Challenge(tool, params = {}) {
  const url = buildUrl(`/api/x402/${tool}`, params);
  const res = await fetch(url, { headers: { accept: "application/json" } });
  const header = res.headers.get("payment-required") ?? res.headers.get("PAYMENT-REQUIRED");
  let paymentRequired = null;
  if (header) {
    try {
      paymentRequired = JSON.parse(Buffer.from(header, "base64").toString("utf8"));
    } catch {
      paymentRequired = header;
    }
  }
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = text.slice(0, 500);
  }
  return { status: res.status, url: url.toString(), paymentRequired, body };
}

// --- Response-shape helpers (used by tests and examples) ---------------------

export function assertScoreHookShape(data) {
  if (typeof data?.score !== "number") throw new Error("score-hook: missing numeric score");
  if (typeof data?.verdict !== "string") throw new Error("score-hook: missing verdict");
  const p = data.probabilities ?? {};
  const total = ["0", "1", "2", "3"].reduce((sum, k) => sum + (p[k] ?? 0), 0);
  if (Math.abs(total - 1) > 0.02) throw new Error(`score-hook: probabilities sum to ${total}, expected ~1`);
  return data;
}

export function assertDomainIntelShape(data) {
  if (typeof data?.domain !== "string") throw new Error("domain-intel: missing domain");
  if (!Array.isArray(data?.aRecords)) throw new Error("domain-intel: aRecords must be an array");
  if (typeof data?.securityScore !== "number") throw new Error("domain-intel: missing securityScore");
  return data;
}

/** Rank hooks by score, best first. Calls the live API once per hook. */
export async function rankHooks(hooks, opts) {
  const scored = [];
  for (const hook of hooks) {
    const data = assertScoreHookShape(await scoreHook(hook, opts));
    scored.push({ hook, score: data.score, verdict: data.verdict, probabilities: data.probabilities });
  }
  return scored.sort((a, b) => b.score - a.score);
}
