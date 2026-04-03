/**
 * Display helpers for on-chain mixer fees (basis points: 100 bps = 1%).
 */

/**
 * Format protocol fee basis points as a percentage label (e.g. BigInt(25) → "0.25%", BigInt(250) → "2.5%").
 */
export function feeBpsToPercentString(bps: bigint): string {
  const n = Number(bps);
  if (!Number.isFinite(n) || n < 0) return "—";
  const pct = n / 100;
  const s = pct.toFixed(4).replace(/\.?0+$/, "");
  return `${s}%`;
}
