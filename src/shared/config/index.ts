/**
 * Config normalization and chain resolution.
 * Re-exports from single config module.
 */

export type {
  ConfigInput,
  NormalizedEvmConfig,
  NormalizedSolanaConfig,
  NormalizedMixerConfig,
} from "./config";

export {
  normalizeConfig,
  normalizeEvmConfig,
  normalizeSolanaConfig,
  getEvmChainConfig,
  getEvmChainIds,
  getSolanaChainConfig,
  getSolanaNetworks,
} from "./config";
