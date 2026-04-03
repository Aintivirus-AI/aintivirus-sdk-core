import type { GraphFetch } from "./types";

export function requireFetch(customFetch?: GraphFetch): GraphFetch {
  const f = customFetch ?? (globalThis as any).fetch;
  if (!f) {
    throw new Error(
      "No fetch() available. Provide config.fetch (or use Node.js >= 18).",
    );
  }
  return f.bind(globalThis);
}

/** Normalize address to lowercase for stable pool id (subgraph uses hex addresses). */
export function normalizeAsset(asset: string): string {
  return asset.toLowerCase().startsWith("0x") ? asset.toLowerCase() : asset;
}

/** Pool id format in subgraph: <asset>-<amount> */
export function getPoolId(asset: string, amount: bigint): string {
  return `${normalizeAsset(asset)}-${amount.toString()}`;
}

export function asBigint(value: unknown): bigint {
  if (typeof value === "bigint") return value;
  if (typeof value === "number") return BigInt(value);
  if (typeof value === "string") return BigInt(value);
  throw new Error(`Expected BigInt-like value, got: ${String(value)}`);
}
