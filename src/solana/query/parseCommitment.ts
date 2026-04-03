/**
 * Parse commitment strings from the Solana query service / indexer.
 *
 * The API often returns 32-byte field elements as **64 hex characters without a 0x prefix**;
 * `BigInt("aabb…")` would throw, so we normalize here.
 *
 * Also accepts `0x`-prefixed hex and plain decimal strings (e.g. other indexers).
 */
export function parseQueryServiceCommitment(raw: string): bigint {
  const s = raw.trim();
  if (!s) {
    throw new Error("Empty commitment string");
  }
  if (s.startsWith("0x") || s.startsWith("0X")) {
    return BigInt(s);
  }
  // Typical Solana indexer: 32-byte value as 64 hex chars, no prefix
  if (/^[0-9a-fA-F]{64}$/.test(s)) {
    return BigInt(`0x${s}`);
  }
  if (/^[0-9]+$/.test(s)) {
    return BigInt(s);
  }
  if (/^[0-9a-fA-F]+$/.test(s)) {
    return BigInt(`0x${s}`);
  }
  throw new Error(
    `Invalid commitment string: ${s.length > 48 ? `${s.slice(0, 48)}…` : s}`,
  );
}
