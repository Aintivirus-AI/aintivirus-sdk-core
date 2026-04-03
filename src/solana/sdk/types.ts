/**
 * Solana SDK layer types. Do not import from evm.
 */

import type { Wallet } from "@coral-xyz/anchor";
import type { Connection } from "@solana/web3.js";
import type { AintiVirusSolana } from "../index";
import type { AintiVirusSolanaQueryService } from "../query";
import type { NormalizedSolanaConfig } from "../../shared/config";

/** Solana-only SDK instance (createSolanaSDK). */
export interface SolanaSDKInstance {
  getConfig(): NormalizedSolanaConfig;
  getSolanaNetworks(): string[];
  getQueryService(network: string): AintiVirusSolanaQueryService | null;
  getSolana(
    network: string,
    wallet: Wallet,
    connection: Connection
  ): AintiVirusSolana | null;
}
