/**
 * Unified multi-chain orchestrator for AintiVirus Mixer.
 *
 * Key ideas:
 * - Chain registry keyed by a single ChainKey string per network.
 * - Adapters per chain family (EVM / Solana).
 * - Lazy client creation; no chain clients are created in the constructor.
 *
 * NOTE:
 * - Current config model is still technology-based (EVM by chainId, Solana by network string).
 * - Chain keys follow a canonical pattern derived from that config:
 *   - EVM:    `evm:${chainId}`   (e.g. "evm:1", "evm:8453")
 *   - Solana: `solana:${network}` (e.g. "solana:mainnet-beta")
 *
 * This keeps the change backward compatible while providing a single entrypoint:
 *
 *   sdk.chains.getChain("evm:1", { signer, provider })
 *   sdk.chains.getChain("solana:mainnet-beta", { wallet, connection })
 *
 * Higher-level, human-friendly aliases like "ethereum" / "base" can be added on top later.
 */

import type { Wallet } from "@coral-xyz/anchor";
import { Connection } from "@solana/web3.js";
import type { Signer, Provider } from "ethers";

import type { EvmChainConfig, SolanaChainConfig } from "../shared/types";
import type { NormalizedMixerConfig } from "../shared/config";
import { AintiVirusEVM } from "../evm";
import { AintiVirusEVMSubgraph } from "../evm/subgraph";
import { AintiVirusSolana } from "../solana";
import { MULTICALL3_ADDRESS } from "../evm/multicall";

export type ChainFamily = "evm" | "solana";

/**
 * Canonical chain key string.
 *
 * For now we derive this from existing config:
 * - EVM:    `evm:${chainId}`   (e.g. "evm:1")
 * - Solana: `solana:${network}` (e.g. "solana:mainnet-beta")
 */
export type ChainKey = string;

export interface BaseChainConfig {
  key: ChainKey;
  family: ChainFamily;
  label: string;
}

export interface EvmRegistryEntry extends BaseChainConfig {
  family: "evm";
  chainId: number;
  config: EvmChainConfig;
}

export interface SolanaRegistryEntry extends BaseChainConfig {
  family: "solana";
  network: string;
  config: SolanaChainConfig;
}

export type RegistryEntry = EvmRegistryEntry | SolanaRegistryEntry;

export interface EvmChainContext {
  /** Wallet-backed signer when connected; `null` for read-only (views / subgraph). */
  signer: Signer | null;
  provider: Provider;
}

export interface SolanaChainContext {
  wallet: Wallet;
  connection: Connection;
}

export type ChainContext = EvmChainContext | SolanaChainContext;

/**
 * Simple in-memory cache keyed by arbitrary string.
 * Used to cache created chain clients.
 */
class ClientRegistry {
  private cache = new Map<string, unknown>();

  get<T>(key: string): T | undefined {
    return this.cache.get(key) as T | undefined;
  }

  set<T>(key: string, value: T): void {
    this.cache.set(key, value);
  }

  has(key: string): boolean {
    return this.cache.has(key);
  }

  clear(key?: string): void {
    if (key) this.cache.delete(key);
    else this.cache.clear();
  }
}

/**
 * Unified orchestrator sitting on top of EvmSDK and SolanaSDK.
 * Does NOT construct AintiVirusEVM / AintiVirusSolana eagerly – clients
 * are created lazily and cached based on chain key + runtime identity.
 */
export class AintiVirusSDK {
  private readonly normalized: NormalizedMixerConfig;
  private readonly registry: Record<ChainKey, RegistryEntry>;
  private readonly clients = new ClientRegistry();

  constructor(normalizedConfig: NormalizedMixerConfig) {
    this.normalized = normalizedConfig;
    this.registry = this.buildRegistry(normalizedConfig);
  }

  private buildRegistry(
    config: NormalizedMixerConfig,
  ): Record<ChainKey, RegistryEntry> {
    const out: Record<ChainKey, RegistryEntry> = {};

    const evmChains = config.chains?.evm ?? {};
    for (const [idStr, chainConfig] of Object.entries(evmChains)) {
      const chainId = Number(idStr);
      if (!Number.isFinite(chainId)) continue;
      const key: ChainKey = `evm:${chainId}`;
      out[key] = {
        key,
        family: "evm",
        label: key,
        chainId,
        config: chainConfig,
      };
    }

    const solanaChains = config.chains?.solana ?? {};
    for (const [network, chainConfig] of Object.entries(solanaChains)) {
      const key: ChainKey = `solana:${network}`;
      out[key] = {
        key,
        family: "solana",
        label: key,
        network,
        config: chainConfig,
      };
    }

    return out;
  }

  /**
   * Get the full list of supported chain keys.
   */
  getSupportedChains(): ChainKey[] {
    return Object.keys(this.registry);
  }

  /**
   * Get registry entry for a chain key.
   */
  getChainConfig(chainKey: ChainKey): RegistryEntry | undefined {
    return this.registry[chainKey];
  }

  /**
   * Get all chains for a given family.
   */
  getChainsByFamily(family: ChainFamily): RegistryEntry[] {
    return Object.values(this.registry).filter(
      (entry) => entry.family === family,
    );
  }

  hasChain(chainKey: ChainKey): boolean {
    return this.registry[chainKey] != null;
  }

  disposeChain(chainKey: ChainKey): void {
    this.clients.clear(chainKey);
  }

  disposeAll(): void {
    this.clients.clear();
  }

  /**
   * Unified access point.
   *
   * - For EVM chains (`evm:*`): expects { signer, provider } context (`signer` may be null for read-only).
   * - For Solana chains (`solana:*`): expects { wallet, connection } context.
   *
   * Throws if the chainKey is unknown or required context is missing.
   */
  getChain(
    chainKey: ChainKey,
    context: ChainContext,
  ): AintiVirusEVM | AintiVirusSolana {
    const entry = this.registry[chainKey];
    if (!entry) {
      throw new Error(`Unsupported chain key: ${chainKey}`);
    }

    const cacheKey = this.buildCacheKey(chainKey, context);
    const cached = this.clients.get<AintiVirusEVM | AintiVirusSolana>(cacheKey);
    if (cached) return cached;

    let client: AintiVirusEVM | AintiVirusSolana;

    if (entry.family === "evm") {
      const ctx = context as Partial<EvmChainContext>;
      if (!ctx.provider) {
        throw new Error(
          `EVM chain ${chainKey} requires { provider } in context`,
        );
      }
      const chainConfig = entry.config;
      try {
        const useMulticall =
          chainConfig.useMulticall ?? this.normalized.useMulticall ?? false;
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

        client = new AintiVirusEVM(
          chainConfig.factoryAddress,
          ctx.signer ?? null,
          ctx.provider,
          chainConfig.wethGatewayAddress,
          chainConfig.wethAddress,
          useMulticall,
          multicallAddress,
          subgraph,
        );
      } catch (err) {
        throw new Error(
          `Failed to create EVM client for chainId ${entry.chainId}: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    } else {
      const ctx = context as Partial<SolanaChainContext>;
      if (!ctx.connection) {
        throw new Error(
          `Solana chain ${chainKey} requires { connection } in context`,
        );
      }
      const chainConfig = entry.config;
      try {
        const connectionToUse =
          chainConfig.rpcUrl != null
            ? new Connection(chainConfig.rpcUrl)
            : ctx.connection;
        client = new AintiVirusSolana(ctx.wallet ?? null, connectionToUse, {
          factoryProgramId: chainConfig.factoryProgramId,
          mixerProgramId: chainConfig.mixerProgramId,
          stakingProgramId: chainConfig.stakingProgramId,
          wSolMint: chainConfig.wSolMint,
          paymentProgramId: chainConfig.paymentProgramId,
          queryUrl: chainConfig.queryUrl,
        });
      } catch (err) {
        throw new Error(
          `Failed to create Solana client for network ${entry.network}: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
    }

    this.clients.set(cacheKey, client);
    return client;
  }

  private buildCacheKey(chainKey: ChainKey, context: ChainContext): string {
    // Cache key must include whether the runtime context is a signer or a read-only provider.
    // Otherwise, if a provider-only instance is created first, later calls that require
    // `signer` (writes) may reuse the same cached instance and fail.
    if (chainKey.startsWith("evm:")) {
      const { signer } = context as EvmChainContext;
      const s = signer as
        | (Signer & { address?: string; account?: { address?: string } })
        | null;
      const address = s
        ? typeof s.address === "string"
          ? s.address.toLowerCase()
          : typeof s.account?.address === "string"
            ? s.account.address.toLowerCase()
            : "signer-unknown"
        : "provider";

      return `${chainKey}:${signer ? `signer:${address}` : "provider"}`;
    }

    // Solana: cache per wallet public key + RPC endpoint.
    if (chainKey.startsWith("solana:")) {
      const { wallet, connection } = context as SolanaChainContext;
      const walletPubkey =
        wallet?.publicKey && typeof wallet.publicKey.toBase58 === "function"
          ? wallet.publicKey.toBase58()
          : "unknown";
      const rpcEndpoint =
        typeof (connection as any)?.rpcEndpoint === "string"
          ? (connection as any).rpcEndpoint
          : typeof (connection as any)?._rpcEndpoint === "string"
            ? (connection as any)._rpcEndpoint
            : "unknown";
      return `${chainKey}:wallet:${walletPubkey}:rpc:${rpcEndpoint}`;
    }

    // Fallback: keep old behavior.
    return chainKey;
  }
}
