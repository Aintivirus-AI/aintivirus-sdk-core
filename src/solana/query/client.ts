import type { DeployedMixer } from "../../shared/types";
import type {
  SolanaDepositCountWireResponse,
  SolanaDepositsByMixerWireResponse,
  SolanaIndexedDeposit,
  SolanaIndexedWithdrawal,
  SolanaQueryPagination,
  SolanaQueryServiceConfig,
  SolanaDeployedMixersResponse,
} from "./types";
import { parseQueryServiceCommitment } from "./parseCommitment";

function requireFetch(
  customFetch?: SolanaQueryServiceConfig["fetch"],
): NonNullable<SolanaQueryServiceConfig["fetch"]> {
  if (customFetch) return customFetch;
  if (typeof globalThis.fetch !== "function") {
    throw new Error("Fetch API is unavailable in this runtime");
  }
  return globalThis.fetch.bind(globalThis);
}

function toBigInt(value: unknown, field: string): bigint {
  if (typeof value === "bigint") return value;
  if (typeof value === "number") return BigInt(value);
  if (typeof value === "string") return BigInt(value);
  throw new Error(`Invalid bigint field: ${field}`);
}

function parseDepositCount(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const n = Number(value);
    if (Number.isFinite(n)) return n;
  }
  throw new Error("Invalid deposit count in query-service response");
}

export class AintiVirusSolanaQueryService {
  private readonly endpoint: string;
  private readonly fetch: NonNullable<SolanaQueryServiceConfig["fetch"]>;
  private readonly headers?: Record<string, string>;

  constructor(config: SolanaQueryServiceConfig) {
    this.endpoint = config.endpoint.replace(/\/+$/, "");
    this.fetch = requireFetch(config.fetch);
    this.headers = config.headers;
  }

  private async request<T>(
    path: string,
    query?: Record<string, string>,
  ): Promise<T> {
    const url = new URL(path, `${this.endpoint}/`);
    for (const [k, v] of Object.entries(query ?? {})) {
      url.searchParams.set(k, v);
    }
    const res = await this.fetch(url, {
      method: "GET",
      headers: {
        ...(this.headers ?? {}),
      },
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(
        `Solana query-service HTTP ${res.status}: ${text || res.statusText}`,
      );
    }
    return (await res.json()) as T;
  }

  async getDeployedMixers(
    pagination?: SolanaQueryPagination,
  ): Promise<DeployedMixer[]> {
    const limit = pagination?.limit ?? 300;
    const offset = pagination?.offset ?? 0;
    const data = await this.request<SolanaDeployedMixersResponse>(
      "/mixer/deployed",
      {
        limit: String(limit),
        offset: String(offset),
      },
    );

    return (data.items ?? []).map((item) => ({
      mixer: item.mixer,
      mixerPoolAddress: item.pool,
      amount: toBigInt(item.amount, "amount"),
      asset: item.asset,
      giftCardEnabled: item.giftCardEnabled,
    }));
  }

  /**
   * Fetch all deposit pages until the API returns an empty batch, or `minCount` distinct items
   * have been collected (whichever comes first).
   */
  async getDepositsByMixerAll(
    mixer: string,
    options?: { pageSize?: number; minCount?: number },
  ): Promise<SolanaIndexedDeposit[]> {
    const pageSize = options?.pageSize ?? 500;
    const minCount = options?.minCount;
    const merged = new Map<string, SolanaIndexedDeposit>();
    let offset = 0;
    const maxPages = 10_000;

    for (let page = 0; page < maxPages; page++) {
      const batch = await this.getDepositsByMixer(mixer, {
        limit: pageSize,
        offset,
      });
      if (batch.length === 0) break;
      for (const row of batch) {
        merged.set(row.signature, row);
      }
      offset += batch.length;
      if (batch.length < pageSize) break;
      if (minCount != null && merged.size >= minCount) break;
    }

    return [...merged.values()];
  }

  async getDepositsByMixer(
    mixer: string,
    pagination?: SolanaQueryPagination,
  ): Promise<SolanaIndexedDeposit[]> {
    const limit = pagination?.limit ?? 100;
    const offset = pagination?.offset ?? 0;
    const data = await this.request<SolanaDepositsByMixerWireResponse>(
      `/mixer/${encodeURIComponent(mixer)}/deposits`,
      {
        limit: String(limit),
        offset: String(offset),
      },
    );

    return (data.items ?? []).map((item) => ({
      pool: item.pool,
      asset: item.asset,
      amount: toBigInt(item.amount, "amount"),
      commitment: parseQueryServiceCommitment(item.commitment).toString(),
      signature: item.signature,
      slot: toBigInt(item.slot, "slot"),
      depositor: item.depositor ?? null,
      protocolFee:
        item.protocol_fee != null
          ? toBigInt(item.protocol_fee, "protocol_fee")
          : null,
      partnerFee:
        item.partner_fee != null
          ? toBigInt(item.partner_fee, "partner_fee")
          : null,
      status: item.status,
      createdAt: item.created_at,
    }));
  }

  /**
   * `GET /mixer/:pool/deposits/count` — server-side count with optional `created_at >= since_ms`.
   */
  async getDepositCountByMixer(
    mixer: string,
    options?: { sinceMs?: number },
  ): Promise<{ pool: string; since_ms?: number | null; count: number }> {
    const query: Record<string, string> = {};
    if (options?.sinceMs != null) {
      query.since_ms = String(Math.floor(options.sinceMs));
    }
    const data = await this.request<SolanaDepositCountWireResponse>(
      `/mixer/${encodeURIComponent(mixer)}/deposits/count`,
      Object.keys(query).length ? query : undefined,
    );
    return {
      pool: data.pool,
      since_ms: data.since_ms,
      count: parseDepositCount(data.count),
    };
  }

  /**
   * Lifetime deposit count and count in a time window via the query-service count endpoint
   * (no full deposit list pagination).
   */
  async tallyDepositsByMixer(
    mixer: string,
    options?: {
      sinceMs?: number;
    },
  ): Promise<number> {
    const sinceMs = options?.sinceMs;
    const data = await this.getDepositCountByMixer(mixer, { sinceMs });
    return data.count;
  }

  async getWithdrawals(
    pagination?: SolanaQueryPagination,
  ): Promise<SolanaIndexedWithdrawal[]> {
    const limit = pagination?.limit ?? 100;
    const offset = pagination?.offset ?? 0;
    const data = await this.request<{
      items?: Array<{
        pool?: string | null;
        mixer: string;
        asset: string;
        amount: string;
        recipient: string;
        nullifier_hash: string;
        fee: string;
        relayer?: string | null;
        signature: string;
        slot: string;
        status: string;
        created_at: string;
      }>;
    }>("/mixer/withdrawals", {
      limit: String(limit),
      offset: String(offset),
    });

    return (data.items ?? []).map((item) => ({
      pool: item.pool ?? null,
      mixer: item.mixer,
      asset: item.asset,
      amount: toBigInt(item.amount, "amount"),
      recipient: item.recipient,
      nullifierHash: item.nullifier_hash,
      fee: toBigInt(item.fee, "fee"),
      relayer: item.relayer ?? null,
      signature: item.signature,
      slot: toBigInt(item.slot, "slot"),
      status: item.status,
      createdAt: item.created_at,
    }));
  }
}
