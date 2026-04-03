/**
 * Combined mixer SDK: EVM + Solana in one instance.
 * Orchestrates EvmSDK and SolanaSDK; never imports chain-specific low-level code directly.
 */

import type { SDKConfig } from "../shared/types";
import { normalizeConfig } from "../shared/config";
import type { NormalizedMixerConfig } from "../shared/config";
import {
  AintiVirusSDK,
  type ChainKey,
  type RegistryEntry,
} from "./AintiVirusSDK";

/** Context for EVM chains: explicit signer (or null read-only) + provider. */
export type GetChainContext =
  | {
      signer: import("ethers").Signer | null;
      provider: import("ethers").Provider;
    }
  | {
      wallet: import("@coral-xyz/anchor").Wallet | null;
      connection: import("@solana/web3.js").Connection;
    };

/** Combined instance (createMixerSDK): EVM + Solana with backward-compat getEVM/getSolana. */
export interface MixerSDKInstance {
  getConfig(): NormalizedMixerConfig;
  /** Unified chain orchestrator (registry + lazy clients). */
  chains: AintiVirusSDK;
  /** Unified access helper over .chains.getChain. */
  getChain(chainKey: ChainKey, context: GetChainContext): unknown;
  /** List supported chain keys (see AintiVirusSDK.getSupportedChains). */
  getSupportedChains(): ChainKey[];
  /** Get registry entry for a chain key. */
  getChainConfig(chainKey: ChainKey): RegistryEntry | undefined;
}

/**
 * Create a multi-chain SDK instance from unified SDKConfig.
 */
export function createMixerSDK(config: SDKConfig): MixerSDKInstance {
  const normalized = normalizeConfig(config);

  // Evm + Solana low-level clients are created lazily inside AintiVirusSDK.
  const chains = new AintiVirusSDK(normalized);

  return {
    getConfig: () => normalized,
    chains,
    getChain: chains.getChain.bind(chains),
    getSupportedChains: chains.getSupportedChains.bind(chains),
    getChainConfig: chains.getChainConfig.bind(chains),
  };
}
