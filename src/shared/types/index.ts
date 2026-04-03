/**
 * Shared types used across EVM and Solana SDK layers.
 * Do not import chain-specific modules here.
 */

/**
 * Supported blockchain networks
 */
export enum ChainType {
  EVM = "EVM",
  SOLANA = "SOLANA",
}

/**
 * Withdrawal proof structure.
 * pubSignals: [nullifierHash, recipient, root, fee, relayer]
 */
export interface WithdrawalProof {
  proof: any;
  pA: [bigint, bigint];
  pB: [[bigint, bigint], [bigint, bigint]];
  pC: [bigint, bigint];
  pubSignals: [bigint, bigint, bigint, bigint, bigint];
}

/**
 * Deposit data structure
 */
export interface DepositData {
  secret: bigint;
  nullifier: bigint;
  commitment: bigint;
  amount: bigint;
  /** Asset address (EVM: 0x..., Solana: mint pubkey). Used to identify the pool for withdrawal. */
  assetAddress: string;
}

/**
 * Staking season information for Solana
 */
export interface SolanaStakeSeason {
  seasonId: bigint;
  startTimestamp: bigint;
  endTimestamp: bigint;
  totalStakedSolAmount: bigint;
  totalStakedTokenAmount: bigint;
  totalRewardSolAmount: bigint;
  totalRewardTokenAmount: bigint;
  totalSolWeightValue: bigint;
  totalTokenWeightValue: bigint;
}

/**
 * Staker record information for Solana
 */
export interface SolanaStakerRecord {
  solStakedSeasonId: bigint;
  tokenStakedSeasonId: bigint;
  solStakedTimestamp: bigint;
  tokenStakedTimestamp: bigint;
  stakedSolAmount: bigint;
  stakedTokenAmount: bigint;
  solWeightValue: bigint;
  tokenWeightValue: bigint;
  claimedCount?: bigint;
}

/**
 * Staking season information for EVM
 */
export interface EVMStakeSeason {
  seasonId: bigint;
  startTimestamp: bigint;
  endTimestamp: bigint;
  totalStakedEthAmount: bigint;
  totalStakedTokenAmount: bigint;
  totalRewardEthAmount: bigint;
  totalRewardTokenAmount: bigint;
  totalEthWeightValue: bigint;
  totalTokenWeightValue: bigint;
}

/**
 * Staker record information for EVM
 */
export interface EVMStakerRecord {
  ethStakedSeasonId: bigint;
  tokenStakedSeasonId: bigint;
  ethStakedTimestamp: bigint;
  tokenStakedTimestamp: bigint;
  stakedEthAmount: bigint;
  stakedTokenAmount: bigint;
  ethWeightValue: bigint;
  tokenWeightValue: bigint;
  claimedCount?: bigint;
}

/**
 * Staking season information (union type for backward compatibility)
 * @deprecated Use SolanaStakeSeason or EVMStakeSeason instead
 */
export type StakeSeason = SolanaStakeSeason | EVMStakeSeason;

/**
 * Staker record information (union type for backward compatibility)
 * @deprecated Use SolanaStakerRecord or EVMStakerRecord instead
 */
export type StakerRecord = SolanaStakerRecord | EVMStakerRecord;

/**
 * Per-chain EVM config (one entry per chainId in MixerSDKConfig.chains.evm).
 */
export interface EvmChainConfig {
  factoryAddress: string;
  wethAddress?: string;
  wethGatewayAddress?: string;
  rpcUrl?: string;
  subgraphUrl?: string;
  subgraphApiKey?: string;
  paymentAddress?: string;
  multicallAddress?: string;
  useMulticall?: boolean;
}

/**
 * Per-network Solana config (one entry per network in MixerSDKConfig.chains.solana).
 */
export interface SolanaChainConfig {
  factoryProgramId: string;
  mixerProgramId: string;
  stakingProgramId: string;
  wSolMint?: string;
  paymentProgramId?: string;
  rpcUrl?: string;
  /** Optional Nest query-service base URL (subgraph-like read API for Solana). */
  queryUrl?: string;
}

/**
 * SDK config shape – single unified multi-chain config.
 * Use chains.evm / chains.solana; no legacy top-level evm/solana.
 */
export interface SDKConfig {
  chains: {
    evm: Record<number, EvmChainConfig>;
    solana?: Record<string, SolanaChainConfig>;
  };
  useMulticall?: boolean;
}

/** Alias for SDKConfig (unified multi-chain config). */
export type MixerSDKConfig = SDKConfig;

/**
 * Deployed mixer pool item (chain-agnostic).
 * Used by both EVM and Solana `getDeployedMixers()` APIs.
 */
export interface DeployedMixer {
  /** Mixer PDA address. */
  mixer: string;
  /** Pool/pda address for this (asset, amount) mixer. */
  mixerPoolAddress: string;
  /** Fixed mixer amount this pool accepts (smallest unit). */
  amount: bigint;
  /** Asset identifier (EVM token address or Solana mint address). */
  asset: string;
}

/**
 * Same input for EVM and Solana pool deposit analytics.
 * - `poolId`: subgraph-style id (`<asset>-<amount>`); used on EVM.
 * - `poolAddress`: mixer pool contract (EVM) or pool PDA (Solana); used for indexer on Solana.
 */
export interface MixerPoolDepositStatsFilter {
  poolId: string;
  poolAddress: string;
  /** Inclusive lower bound for the windowed count (unix ms). */
  rangeStartMs: number;
}

/**
 * Same output for EVM and Solana pool deposit analytics.
 */
export interface MixerPoolDepositStatsResult {
  /** Lifetime deposits in the pool (anonymity set). */
  poolTotalDeposits: bigint;
  /** Deposits with time ≥ rangeStartMs (through “now”). */
  depositsInRange: bigint;
}

/**
 * Segment-based deposit statistics output.
 */
export interface DepositStatisticResult {
  /** Deposits in the selected segment window. */
  depositsInRange: bigint;
}

/**
 * Fixed segment windows for deposit statistics.
 */
export type DepositStatisticSegment = "1h" | "24h" | "1W" | "1M" | "1Y" | "ALL";

/**
 * Segment-based filter for deposit statistics.
 */
export interface DepositStatisticFilter {
  poolAddress: string;
  segment: DepositStatisticSegment;
}

/**
 * Deployed mixer item from Solana SDK getDeployedMixers().
 * Extends the chain-agnostic `DeployedMixer` shape with Solana-only fields.
 */
export interface SolanaDeployedMixer extends DeployedMixer {
  /** Solana mixer PDA. */
  mixer: string;
  /** Whether gift-card withdrawals are enabled for this mixer pool. */
  giftCardEnabled: boolean;
}

/**
 * Transaction result
 */
export interface TransactionResult {
  txHash: string;
  blockNumber?: number;
  blockTime?: number;
}

/**
 * Hook configuration for EVM
 */
export interface EVMHookConfig {
  factoryAddress: string;
  tokenAddress?: string;
}

/**
 * Hook configuration for Solana
 */
export interface SolanaHookConfig {
  factoryProgramId: string;
  mixerProgramId: string;
  stakingProgramId: string;
  tokenMint?: string;
}
