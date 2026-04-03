import type { DeployedMixer } from "../../shared/types";

export interface SolanaQueryServiceConfig {
  endpoint: string;
  fetch?: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  headers?: Record<string, string>;
}

export interface SolanaQueryPagination {
  limit?: number;
  offset?: number;
}

export interface SolanaIndexedDeployedMixer extends DeployedMixer {
  mixer: string;
  giftCardEnabled: boolean;
}

/** Raw JSON item from `GET /mixer/:mixer/deposits` */
export interface SolanaDepositsByMixerWireItem {
  pool: string;
  asset: string;
  amount: string;
  commitment: string;
  signature: string;
  slot: string;
  depositor?: string | null;
  protocol_fee?: string | null;
  partner_fee?: string | null;
  status: string;
  created_at: string;
}

/** Raw JSON body from `GET /mixer/:mixer/deposits` */
export interface SolanaDepositsByMixerWireResponse {
  mixer?: string;
  limit?: number;
  offset?: number;
  items?: SolanaDepositsByMixerWireItem[];
}

/** Raw JSON from `GET /mixer/:pool/deposits/count?since_ms=` */
export interface SolanaDepositCountWireResponse {
  pool: string;
  since_ms?: number | null;
  count: number | string;
}

export interface SolanaIndexedDeposit {
  pool: string;
  asset: string;
  amount: bigint;
  /** Canonical decimal string of the commitment field element (safe for `BigInt(commitment)`). */
  commitment: string;
  signature: string;
  slot: bigint;
  depositor: string | null;
  protocolFee: bigint | null;
  partnerFee: bigint | null;
  status: string;
  createdAt: string;
}

export interface SolanaIndexedWithdrawal {
  pool: string | null;
  mixer: string;
  asset: string;
  amount: bigint;
  recipient: string;
  nullifierHash: string;
  fee: bigint;
  relayer: string | null;
  signature: string;
  slot: bigint;
  status: string;
  createdAt: string;
}
export type SolanaDeployedMixersResponse = {
  items?: Array<{
    pool: string;
    mixer: string;
    asset: string;
    amount: string;
    giftCardEnabled: boolean;
  }>;
};
