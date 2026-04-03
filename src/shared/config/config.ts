/**
 * Config normalization and chain resolution.
 * Single module: canonical types, normalizers, and getters.
 * EVM and Solana never import each other; only shared and core use both.
 */

import type {
  EvmChainConfig,
  SolanaChainConfig,
  SDKConfig,
} from "../types";

/** Input accepted by normalizers (full SDKConfig or partial/chain-specific). */
export type ConfigInput = Pick<SDKConfig, "useMulticall"> & {
  chains?: {
    evm?: Record<number, EvmChainConfig>;
    solana?: Record<string, SolanaChainConfig>;
  };
};

// ─── Normalized types (canonical shapes) ─────────────────────────────────────

export interface NormalizedEvmConfig {
  chains: { evm: Record<number, EvmChainConfig> };
  useMulticall?: boolean;
}

export interface NormalizedSolanaConfig {
  chains: { solana: Record<string, SolanaChainConfig> };
}

export interface NormalizedMixerConfig {
  chains: {
    evm: Record<number, EvmChainConfig>;
    solana: Record<string, SolanaChainConfig>;
  };
  useMulticall?: boolean;
}

// ─── Normalizers (input → canonical shape) ───────────────────────────────────

/** Normalize to EVM-only. Accepts full config or evm-only shape. */
export function normalizeEvmConfig(config: ConfigInput): NormalizedEvmConfig {
  return {
    chains: { evm: { ...(config.chains?.evm ?? {}) } },
    useMulticall: config.useMulticall,
  };
}

/** Normalize to Solana-only. Accepts full config or solana-only shape. */
export function normalizeSolanaConfig(
  config: ConfigInput
): NormalizedSolanaConfig {
  return {
    chains: { solana: { ...(config.chains?.solana ?? {}) } },
  };
}

/** Normalize to full mixer config (chains.evm + chains.solana). */
export function normalizeConfig(config: ConfigInput): NormalizedMixerConfig {
  const evm = normalizeEvmConfig(config);
  const solana = normalizeSolanaConfig(config);
  return {
    chains: { evm: evm.chains.evm, solana: solana.chains.solana },
    useMulticall: evm.useMulticall,
  };
}

// ─── Getters (normalized config only; no internal normalization) ───────────────

export function getEvmChainConfig(
  config: NormalizedEvmConfig | NormalizedMixerConfig,
  chainId: number
): EvmChainConfig | undefined {
  return config.chains.evm[chainId];
}

export function getEvmChainIds(
  config: NormalizedEvmConfig | NormalizedMixerConfig
): number[] {
  return Object.keys(config.chains.evm).map(Number);
}

export function getSolanaChainConfig(
  config: NormalizedSolanaConfig | NormalizedMixerConfig,
  network: string
): SolanaChainConfig | undefined {
  return config.chains.solana[network];
}

export function getSolanaNetworks(
  config: NormalizedSolanaConfig | NormalizedMixerConfig
): string[] {
  return Object.keys(config.chains.solana);
}
