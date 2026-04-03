/**
 * Factory for Solana-only SDK instance. Normalizes config and returns SolanaSDK.
 */

import type {
  MixerSDKConfig,
  SDKConfig,
  SolanaChainConfig,
} from "../../shared/types";
import {
  normalizeSolanaConfig,
  type NormalizedSolanaConfig,
} from "../../shared/config";
import { SolanaSDK } from "./SolanaSDK";
import type { SolanaSDKInstance } from "./types";

export type { SolanaSDKInstance, NormalizedSolanaConfig };

/** Config input for createSolanaSDK (full config or solana-only shape). */
export type CreateSolanaSDKConfig =
  | MixerSDKConfig
  | SDKConfig
  | { chains?: { solana?: Record<string, SolanaChainConfig> } };

/**
 * Create Solana-only SDK instance. Pass Solana config (full MixerSDKConfig, SDKConfig, or solana-only).
 */
export function createSolanaSDK(
  config: CreateSolanaSDKConfig,
): SolanaSDKInstance {
  const normalized = normalizeSolanaConfig(config);
  const solana = new SolanaSDK(normalized);
  return {
    getConfig: () => solana.getConfig(),
    getSolanaNetworks: () => solana.getNetworks(),
    getQueryService: solana.getQueryService.bind(solana),
    getSolana: solana.getSolana.bind(solana),
  };
}
