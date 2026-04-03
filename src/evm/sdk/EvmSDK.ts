/**
 * EVM SDK layer: config, caching, clean API over AintiVirusEVM.
 * Never import from solana.
 */

import type { Signer } from "ethers";
import type { Provider } from "ethers";
import { AintiVirusEVM } from "../index";
import { MULTICALL3_ADDRESS } from "../multicall";
import type { NormalizedEvmConfig } from "../../shared/config";
import { getEvmChainConfig, getEvmChainIds } from "../../shared/config";
import { AintiVirusEVMSubgraph } from "../subgraph";

export class EvmSDK {
  private readonly config: NormalizedEvmConfig;
  private readonly instances = new Map<string, AintiVirusEVM>();

  constructor(config: NormalizedEvmConfig) {
    this.config = config;
  }

  getConfig(): NormalizedEvmConfig {
    return this.config;
  }

  getChainIds(): number[] {
    return getEvmChainIds(this.config);
  }

  /**
   * Get low-level AintiVirusEVM for a chain. Uses lazy instantiation + caching by chainId and signer/provider identity.
   */
  getEVM(
    chainId: number,
    signer: Signer | null,
    provider: Provider,
  ): AintiVirusEVM | null {
    const chainConfig = getEvmChainConfig(this.config, chainId);
    if (!chainConfig) return null;

    const s = signer as
      | (Signer & {
          address?: string;
          account?: { address?: string };
        })
      | null;
    const address = s
      ? typeof s.address === "string"
        ? s.address.toLowerCase()
        : typeof s.account?.address === "string"
          ? s.account.address.toLowerCase()
          : "signer-unknown"
      : "provider";
    const key = `${chainId}-${address}`;

    if (!this.instances.has(key)) {
      try {
        const useMulticall =
          chainConfig.useMulticall ?? this.config.useMulticall ?? false;
        const multicallAddress =
          chainConfig.multicallAddress ?? MULTICALL3_ADDRESS;

        const subgraph =
          chainConfig.subgraphUrl != null
            ? new AintiVirusEVMSubgraph({
                endpoint: chainConfig.subgraphUrl,
                headers: chainConfig.subgraphApiKey
                  ? { Authorization: `Bearer ${chainConfig.subgraphApiKey}` }
                  : undefined,
              })
            : null;

        const instance = new AintiVirusEVM(
          chainConfig.factoryAddress,
          signer,
          provider,
          chainConfig.wethGatewayAddress,
          chainConfig.wethAddress,
          useMulticall,
          multicallAddress,
          subgraph,
        );
        this.instances.set(key, instance);
      } catch {
        return null;
      }
    }

    return this.instances.get(key) ?? null;
  }
}
