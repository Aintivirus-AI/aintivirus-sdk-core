/**
 * AintiVirus SDK Core – framework-agnostic Web3 logic.
 * No React. Use @aintivirus-ai/sdk-react for hooks and provider.
 *
 * Internal layout: shared/ (types, errors, config, utils), core/ (createMixerSDK),
 * evm/ + evm/sdk/, solana/ + solana/sdk/. Never import across chains (evm ↔ solana).
 */

export * from "./shared/types";
export {
  ERROR_CODES,
  MixerSDKError,
  SignerRequiredError,
  TransactionError,
  SubgraphError,
  ProofError,
  MulticallError,
} from "./shared/errors";
export {
  normalizeConfig,
  normalizeEvmConfig,
  normalizeSolanaConfig,
  getEvmChainConfig,
  getSolanaChainConfig,
  getEvmChainIds,
  getSolanaNetworks,
} from "./shared/config";
export type {
  NormalizedMixerConfig,
  NormalizedEvmConfig,
  NormalizedSolanaConfig,
} from "./shared/config";
export { createMixerSDK } from "./core/createMixerSDK";
export type { MixerSDKInstance, GetChainContext } from "./core/createMixerSDK";
export { createEvmSDK } from "./evm/sdk/createEvmSDK";
export type { EvmSDKInstance } from "./evm/sdk";
export { createSolanaSDK } from "./solana/sdk/createSolanaSDK";
export type { SolanaSDKInstance } from "./solana/sdk";
export {
  AintiVirusSolanaQueryService,
  parseQueryServiceCommitment,
  type SolanaQueryServiceConfig,
  type SolanaQueryPagination,
  type SolanaIndexedDeployedMixer,
  type SolanaDepositsByMixerWireItem,
  type SolanaDepositsByMixerWireResponse,
  type SolanaDepositCountWireResponse,
  type SolanaIndexedDeposit,
  type SolanaIndexedWithdrawal,
} from "./solana/query";
export { AintiVirusEVM } from "./evm";
export { MULTICALL3_ADDRESS } from "./evm/multicall";
export { AintiVirusSolana } from "./solana";
export * from "./evm/subgraph";
export * from "./shared/utils/crypto";
export * from "./shared/utils/proof";
export { feeBpsToPercentString } from "./shared/utils/fees";
export {
  fetchCommitmentsAndBuildProof,
  type FetchCommitmentsAndBuildProofParams,
} from "./shared/utils/withdrawProof";
export type {
  DepositData,
  DepositStatisticFilter,
  DepositStatisticResult,
  DepositStatisticSegment,
  WithdrawalProof,
  TransactionResult,
  MixerSDKConfig,
  EvmChainConfig,
  SolanaChainConfig,
  SolanaDeployedMixer,
  DeployedMixer,
  MixerPoolDepositStatsFilter,
  MixerPoolDepositStatsResult,
} from "./shared/types";
export type { SDKConfig } from "./shared/types";
