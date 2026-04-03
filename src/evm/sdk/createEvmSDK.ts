/**
 * Factory for EVM-only SDK instance. Normalizes config and returns EvmSDK.
 */

import type {
  EvmChainConfig,
  MixerSDKConfig,
  SDKConfig,
} from "../../shared/types";
import {
  normalizeEvmConfig,
  type NormalizedEvmConfig,
} from "../../shared/config";
import { EvmSDK } from "./EvmSDK";
import type { EvmSDKInstance } from "./types";

export type { EvmSDKInstance, NormalizedEvmConfig };

/** Config input for createEvmSDK (full config or evm-only shape). */
export type CreateEvmSDKConfig =
  | MixerSDKConfig
  | SDKConfig
  | {
      chains?: { evm?: Record<number, EvmChainConfig> };
      useMulticall?: boolean;
    };

/**
 * Create EVM-only SDK instance. Pass EVM config (full MixerSDKConfig, SDKConfig, or evm-only).
 */
export function createEvmSDK(config: CreateEvmSDKConfig): EvmSDKInstance {
  const normalized = normalizeEvmConfig(config);
  const evm = new EvmSDK(normalized);
  return {
    getConfig: () => evm.getConfig(),
    getEvmChainIds: () => evm.getChainIds(),
    getEVM: evm.getEVM.bind(evm),
  };
}
