import { SubgraphError } from "../../shared/errors";
import { QUERIES } from "./queries";
import {
  type ClaimedEntity,
  type DepositEntity,
  type DepositOrderBy,
  type MixerPool,
  type MixerPoolDetailed,
  type MixerPoolOrderBy,
  type OrderDirection,
  type PaymentProcessedEntity,
  type PaymentStats,
  type ProtocolState,
  type TokenUpdatedEntity,
  type SeasonAssetEntity,
  type SeasonEntity,
  type SeasonSummary,
  type SeasonWithParticipants,
  type StakedEntity,
  type SubgraphClientConfig,
  type UnstakedEntity,
  type WithdrawalEntity,
  type WithdrawalOrderBy,
} from "./types";
import { asBigint, getPoolId as getPoolIdUtil, requireFetch } from "./utils";

export class AintiVirusEVMSubgraph {
  private readonly endpoint: string;
  private readonly fetch: (
    input: RequestInfo | URL,
    init?: RequestInit,
  ) => Promise<Response>;
  private readonly headers?: Record<string, string>;

  constructor(config: SubgraphClientConfig) {
    this.endpoint = config.endpoint;
    this.fetch = requireFetch(config.fetch);
    this.headers = config.headers;
  }

  private async request<TData>(
    query: string,
    variables?: Record<string, unknown>,
  ): Promise<TData> {
    const res = await this.fetch(this.endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(this.headers ?? {}),
      },
      body: JSON.stringify({ query, variables }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new SubgraphError(
        `Subgraph HTTP ${res.status}: ${text || res.statusText}`,
        { status: res.status },
      );
    }

    const json = (await res.json()) as any;
    if (json.errors?.length) {
      const msg = json.errors[0]?.message ?? "Unknown";
      throw new SubgraphError(`Subgraph error: ${msg}`);
    }
    return json.data as TData;
  }

  /**
   * Fetch the Protocol singleton state entity.
   *
   * Note: The actual ID depends on your mappings. If unsure, call `getAnyProtocol()`.
   */
  async getProtocol(id: string): Promise<ProtocolState | null> {
    const data = await this.request<{ protocol: any | null }>(
      QUERIES.protocol,
      {
        id,
      },
    );

    if (!data.protocol) return null;
    const p = data.protocol;
    return {
      id: p.id,
      feeRate: asBigint(p.feeRate),
      relayerFeeRate: BigInt(0),
      factoryAddress: p.factoryAddress ?? null,
      stakingAddress: p.stakingAddress ?? null,
      feeCollector: p.feeCollector ?? null,
      rewardPoolShareBps:
        p.rewardPoolShareBps != null ? asBigint(p.rewardPoolShareBps) : null,
      nextSeasonDuration: asBigint(p.nextSeasonDuration),
      currentSeasonId: asBigint(p.currentSeasonId),
      totalDeposited: asBigint(p.totalDeposited),
      totalWithdrawn: asBigint(p.totalWithdrawn),
      depositCount: asBigint(p.depositCount),
      withdrawalCount: asBigint(p.withdrawalCount),
      totalStaked: asBigint(p.totalStaked),
      totalClaimed: asBigint(p.totalClaimed),
      totalStakedAllTime:
        p.totalStakedAllTime != null
          ? asBigint(p.totalStakedAllTime)
          : undefined,
      totalRewardsAddedAllTime:
        p.totalRewardsAddedAllTime != null
          ? asBigint(p.totalRewardsAddedAllTime)
          : undefined,
      updatedBlockNumber: p.updatedBlockNumber
        ? asBigint(p.updatedBlockNumber)
        : null,
      updatedBlockTimestamp: p.updatedBlockTimestamp
        ? asBigint(p.updatedBlockTimestamp)
        : null,
      updatedTransactionHash: p.updatedTransactionHash ?? null,
    };
  }

  /**
   * Convenience helper when you don't know the Protocol entity id.
   */
  async getProtocolData(): Promise<ProtocolState | null> {
    const data = await this.request<{ protocols: any[] }>(QUERIES.protocolData);
    const p = data.protocols?.[0];
    if (!p) return null;
    return {
      id: p.id,
      feeRate: asBigint(p.feeRate),
      relayerFeeRate: BigInt(0),
      factoryAddress: p.factoryAddress ?? null,
      stakingAddress: p.stakingAddress ?? null,
      feeCollector: p.feeCollector ?? null,
      rewardPoolShareBps:
        p.rewardPoolShareBps != null ? asBigint(p.rewardPoolShareBps) : null,
      nextSeasonDuration: asBigint(p.nextSeasonDuration),
      currentSeasonId: asBigint(p.currentSeasonId),
      totalDeposited: asBigint(p.totalDeposited),
      totalWithdrawn: asBigint(p.totalWithdrawn),
      depositCount: asBigint(p.depositCount),
      withdrawalCount: asBigint(p.withdrawalCount),
      totalStaked: asBigint(p.totalStaked),
      totalClaimed: asBigint(p.totalClaimed),
      totalStakedAllTime:
        p.totalStakedAllTime != null
          ? asBigint(p.totalStakedAllTime)
          : undefined,
      totalRewardsAddedAllTime:
        p.totalRewardsAddedAllTime != null
          ? asBigint(p.totalRewardsAddedAllTime)
          : undefined,
      updatedBlockNumber: p.updatedBlockNumber
        ? asBigint(p.updatedBlockNumber)
        : null,
      updatedBlockTimestamp: p.updatedBlockTimestamp
        ? asBigint(p.updatedBlockTimestamp)
        : null,
      updatedTransactionHash: p.updatedTransactionHash ?? null,
    };
  }

  /**
   * Mixer pools (asset address + fixed amount). Schema id: `<asset>-<amount>`.
   */
  async getMixerPools(params?: {
    first?: number;
    skip?: number;
    asset?: string;
    orderBy?: MixerPoolOrderBy;
    orderDirection?: OrderDirection;
  }): Promise<MixerPool[]> {
    const {
      first = 100,
      skip = 0,
      asset,
      orderBy = "deployedBlockTimestamp",
      orderDirection = "desc",
    } = params ?? {};

    const where = asset ? { asset: asset.toLowerCase() } : {};

    const data = await this.request<{ mixerPools: any[] }>(QUERIES.mixerPools, {
      first,
      skip,
      where,
      orderBy,
      orderDirection,
    });

    return (data.mixerPools ?? []).map((p) => ({
      id: p.id,
      asset: typeof p.asset === "string" ? p.asset : String(p.asset),
      amount: asBigint(p.amount),
      address: typeof p.address === "string" ? p.address : String(p.address),
    }));
  }

  /**
   * Pool id in subgraph: `<asset>-<amount>` (asset = hex address).
   */
  getPoolId(asset: string, amount: bigint): string {
    return getPoolIdUtil(asset, amount);
  }

  async getMixerPoolById(id: string): Promise<MixerPoolDetailed | null> {
    const data = await this.request<{ mixerPool: any | null }>(
      QUERIES.mixerPoolById,
      { id },
    );
    const p = data.mixerPool;
    if (!p) return null;
    return {
      id: p.id,
      asset: typeof p.asset === "string" ? p.asset : String(p.asset),
      amount: asBigint(p.amount),
      address: typeof p.address === "string" ? p.address : String(p.address),
      deployedBlockNumber: asBigint(p.deployedBlockNumber),
      deployedBlockTimestamp: asBigint(p.deployedBlockTimestamp),
      deployedTransactionHash:
        typeof p.deployedTransactionHash === "string"
          ? p.deployedTransactionHash
          : String(p.deployedTransactionHash),
      totalDeposited: asBigint(p.totalDeposited),
      totalWithdrawn: asBigint(p.totalWithdrawn),
      depositCount: asBigint(p.depositCount),
      withdrawalCount: asBigint(p.withdrawalCount),
    };
  }

  async getDeposits(params: {
    poolId?: string;
    /**
     * Mixer pool contract address. Queries the subgraph with `pool_: { address }`
     * so callers do not need the entity id (`<asset>-<amount>`).
     */
    poolAddress?: string;
    /** Inclusive lower bound on `blockTimestamp` (subgraph stores unix seconds). */
    blockTimestampGte?: bigint;
    first?: number;
    skip?: number;
    orderBy?: DepositOrderBy;
    orderDirection?: OrderDirection;
  }): Promise<DepositEntity[]> {
    const {
      poolId,
      poolAddress,
      blockTimestampGte,
      first = 50,
      skip = 0,
      orderBy = "blockTimestamp",
      orderDirection = "desc",
    } = params;

    const where: Record<string, unknown> = {};
    if (poolAddress) {
      where.pool_ = { address: poolAddress.toLowerCase() };
    } else if (poolId) {
      where.pool = poolId;
    }
    if (blockTimestampGte !== undefined) {
      where.blockTimestamp_gte = blockTimestampGte.toString();
    }

    const data = await this.request<{ deposits: any[] }>(QUERIES.deposits, {
      first,
      skip,
      where,
      orderBy,
      orderDirection,
    });

    return (data.deposits ?? []).map((d) => ({
      id: d.id,
      pool: { id: d.pool?.id },
      commitment: d.commitment,
      protocolFee: d.protocolFee != null ? asBigint(d.protocolFee) : undefined,
      extraFee: d.extraFee != null ? asBigint(d.extraFee) : undefined,
      partnerAddress: d.partnerAddress ?? undefined,
      blockNumber: asBigint(d.blockNumber),
      blockTimestamp: asBigint(d.blockTimestamp),
      transactionHash: d.transactionHash,
    }));
  }

  /**
   * Count deposits matching optional pool and optional lower bound on block time.
   * Paginates subgraph pages (first ≤ 1000 per query is typical).
   */
  async countDeposits(params: {
    poolId?: string;
    poolAddress?: string;
    blockTimestampGte?: bigint;
    pageSize?: number;
    maxPages?: number;
  }): Promise<number> {
    const pageSize = Math.min(params.pageSize ?? 1000, 1000);
    const maxPages = params.maxPages ?? 500;
    let skip = 0;
    let total = 0;

    for (let page = 0; page < maxPages; page++) {
      const batch = await this.getDeposits({
        poolId: params.poolAddress ? undefined : params.poolId,
        poolAddress: params.poolAddress,
        blockTimestampGte: params.blockTimestampGte,
        first: pageSize,
        skip,
        orderBy: "blockTimestamp",
        orderDirection: "asc",
      });
      total += batch.length;
      if (batch.length < pageSize) break;
      skip += pageSize;
    }

    return total;
  }

  /**
   * Deposit count for a mixer pool contract in an optional time window.
   * Uses subgraph `Deposit_filter` on related `MixerPool.address` (no pool entity id required).
   */
  async statisticByFilter(params: {
    targetAddress: string;
    blockTimestampGte?: bigint;
  }): Promise<number> {
    return this.countDeposits({
      poolAddress: params.targetAddress,
      blockTimestampGte: params.blockTimestampGte,
    });
  }

  async getWithdrawals(params: {
    poolId?: string;
    to?: string;
    first?: number;
    skip?: number;
    orderBy?: WithdrawalOrderBy;
    orderDirection?: OrderDirection;
  }): Promise<WithdrawalEntity[]> {
    const {
      poolId,
      to,
      first = 50,
      skip = 0,
      orderBy = "blockTimestamp",
      orderDirection = "desc",
    } = params;

    const where: any = {};
    if (poolId) where.pool = poolId;
    if (to) where.to = to.toLowerCase();

    const data = await this.request<{ withdrawals: any[] }>(
      QUERIES.withdrawals,
      {
        first,
        skip,
        where,
        orderBy,
        orderDirection,
      },
    );

    return (data.withdrawals ?? []).map((w) => ({
      id: w.id,
      pool: { id: w.pool?.id },
      to: typeof w.to === "string" ? w.to : String(w.to),
      nullifierHash:
        typeof w.nullifierHash === "string"
          ? w.nullifierHash
          : String(w.nullifierHash),
      blockNumber: asBigint(w.blockNumber),
      blockTimestamp: asBigint(w.blockTimestamp),
      transactionHash:
        typeof w.transactionHash === "string"
          ? w.transactionHash
          : String(w.transactionHash),
    }));
  }

  async getSeason(seasonId: bigint): Promise<SeasonEntity | null> {
    const id = seasonId.toString();
    const data = await this.request<{ season: any | null }>(QUERIES.season, {
      id,
    });

    const s = data.season;
    if (!s) return null;
    return {
      id: s.id,
      seasonId: asBigint(s.seasonId),
      start: asBigint(s.start),
      end: asBigint(s.end),
      duration: asBigint(s.duration),
      totalStaked: s.totalStaked != null ? asBigint(s.totalStaked) : undefined,
      totalReward: s.totalReward != null ? asBigint(s.totalReward) : undefined,
      assets: (s.assets ?? []).map((a: any) => ({
        id: a.id,
        asset: typeof a.asset === "string" ? a.asset : String(a.asset),
        duration: asBigint(a.duration),
        totalStaked: asBigint(a.totalStaked),
        totalReward: asBigint(a.totalReward),
        totalWeight: asBigint(a.totalWeight),
      })),
    };
  }

  /**
   * Get all seasons with TVL and rewards.
   */
  async getAllSeasons(): Promise<SeasonSummary[]> {
    const data = await this.request<{ seasons: any[] }>(QUERIES.allSeasons);
    return (data.seasons ?? []).map((s: any) => ({
      id: s.id,
      seasonId: asBigint(s.seasonId),
      totalStaked: asBigint(s.totalStaked ?? 0),
      totalReward: asBigint(s.totalReward ?? 0),
      start: asBigint(s.start ?? 0),
      end: asBigint(s.end ?? 0),
    }));
  }

  /**
   * Get TokenUpdated events (oldest first so latest per token wins when reducing to current state).
   * Use orderDirection: "asc" and take last event per token to get currently allowed list.
   */
  async getTokenUpdatedList(params?: {
    first?: number;
    skip?: number;
    orderBy?: "blockTimestamp" | "blockNumber";
    orderDirection?: OrderDirection;
  }): Promise<TokenUpdatedEntity[]> {
    const {
      first = 500,
      skip = 0,
      orderBy = "blockTimestamp",
      orderDirection = "asc",
    } = params ?? {};
    const data = await this.request<{ tokenUpdateds: any[] }>(
      QUERIES.tokenUpdatedList,
      { first, skip, where: {}, orderBy, orderDirection },
    );
    return (data.tokenUpdateds ?? []).map((e) => ({
      id: e.id,
      token: typeof e.token === "string" ? e.token : String(e.token),
      allowed: !!e.allowed,
      blockNumber: asBigint(e.blockNumber),
      blockTimestamp: asBigint(e.blockTimestamp),
      transactionHash:
        typeof e.transactionHash === "string"
          ? e.transactionHash
          : String(e.transactionHash),
    }));
  }
}
