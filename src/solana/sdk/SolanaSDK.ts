/**
 * Solana SDK layer: config, clean API over AintiVirusSolana.
 * Never import from evm.
 */

import type { Wallet } from "@coral-xyz/anchor";
import { Connection } from "@solana/web3.js";
import { AintiVirusSolana } from "../index";
import { AintiVirusSolanaQueryService } from "../query";
import type { NormalizedSolanaConfig } from "../../shared/config";
import { getSolanaChainConfig, getSolanaNetworks } from "../../shared/config";

export class SolanaSDK {
  private readonly config: NormalizedSolanaConfig;

  constructor(config: NormalizedSolanaConfig) {
    this.config = config;
  }

  getConfig(): NormalizedSolanaConfig {
    return this.config;
  }

  getNetworks(): string[] {
    return getSolanaNetworks(this.config);
  }

  getQueryService(network: string): AintiVirusSolanaQueryService | null {
    const chainConfig = getSolanaChainConfig(this.config, network);
    if (!chainConfig?.queryUrl) return null;
    try {
      return new AintiVirusSolanaQueryService({
        endpoint: chainConfig.queryUrl,
      });
    } catch {
      return null;
    }
  }

  /**
   * Get low-level AintiVirusSolana for a network.
   */
  getSolana(
    network: string,
    wallet: Wallet,
    connection: Connection,
  ): AintiVirusSolana | null {
    const chainConfig = getSolanaChainConfig(this.config, network);
    if (!chainConfig) return null;

    try {
      const connectionToUse =
        chainConfig.rpcUrl != null
          ? new Connection(chainConfig.rpcUrl)
          : connection;
      return new AintiVirusSolana(wallet, connectionToUse, {
        factoryProgramId: chainConfig.factoryProgramId,
        mixerProgramId: chainConfig.mixerProgramId,
        stakingProgramId: chainConfig.stakingProgramId,
        wSolMint: chainConfig.wSolMint,
        paymentProgramId: chainConfig.paymentProgramId,
        queryUrl: chainConfig.queryUrl,
      });
    } catch {
      return null;
    }
  }
}
