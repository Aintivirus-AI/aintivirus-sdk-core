## AintiVirus SDK Core – Architecture Overview

This SDK is organized around **chain registry + adapters + lazy clients**, with **chain key** as the primary abstraction.

### High-level layout

- `shared/` – types, errors, config normalization, and utilities (crypto, proofs, withdraw).
- `core/`
  - `createMixerSDK.ts` – main entrypoint; builds a multi-chain instance from config.
  - `AintiVirusSDK.ts` – unified chain orchestrator (registry + lazy clients).
- `evm/`
  - `index.ts` – low-level `AintiVirusEVM` client (contracts, multicall, payment, staking).
  - `sdk/` – `EvmSDK` wrapper (config, helpers; no React).
  - `subgraph/` – The Graph helper layer (EVM-only).
- `solana/`
  - `index.ts` – low-level `AintiVirusSolana` client (Anchor programs, staking).
  - `sdk/` – `SolanaSDK` wrapper (config, helpers; no React).
- `shared/utils/` – crypto, circuit & proof helpers, withdraw proof builder.

### Config model

User-facing config is **technology-scoped** but internally normalized:

```ts
import type { MixerSDKConfig } from "@aintivirus-ai/sdk-core";

const config: MixerSDKConfig = {
  chains: {
    evm: {
      1: { factoryAddress: "0x..." /* ... */ },
      8453: { factoryAddress: "0x..." /* ... */ },
    },
    solana: {
      "mainnet-beta": {
        factoryProgramId: "...",
        mixerProgramId: "...",
        stakingProgramId: "...",
      },
      devnet: {
        factoryProgramId: "...",
        mixerProgramId: "...",
        stakingProgramId: "...",
      },
    },
  },
  useMulticall: true,
};
```

`normalizeConfig` converts legacy shapes to a canonical:

- `NormalizedMixerConfig.chains.evm: Record<number, EvmChainConfig>`
- `NormalizedMixerConfig.chains.solana: Record<string, SolanaChainConfig>`

### Chain keys and registry

The orchestrator (`core/AintiVirusSDK.ts`) flattens normalized config into a single **chain registry** keyed by `ChainKey`:

- **EVM:** `evm:${chainId}` – e.g. `"evm:1"`, `"evm:8453"`.
- **Solana:** `solana:${network}` – e.g. `"solana:mainnet-beta"`, `"solana:devnet"`.

Each entry is a `RegistryEntry`:

- `EvmRegistryEntry` – `{ family: "evm", chainId, config }`.
- `SolanaRegistryEntry` – `{ family: "solana", network, config }`.

### Lazy client creation

`AintiVirusSDK` never constructs chain clients in the constructor.

Instead, it keeps:

- A `registry: Record<ChainKey, RegistryEntry>`.
- A `ClientRegistry` (simple `Map<string, unknown>`) keyed by:
  - EVM: `evm:${chainId}:<signer|provider-identity>`.
  - Solana: `solana:${network}:<wallet-pubkey-or-wallet>`.

Clients are created **on first access** and cached:

- EVM: delegates to `EvmSDK.getEVM(chainId, signer, provider)` → `AintiVirusEVM`.
- Solana: delegates to `SolanaSDK.getSolana(network, wallet, connection)` → `AintiVirusSolana`.

### Main runtime API

Create a multi-chain instance:

```ts
import { createMixerSDK } from "@aintivirus-ai/sdk-core";

const sdk = createMixerSDK(config);
```

Inspect chains and resolve clients lazily:

```ts
sdk.getConfig(); // NormalizedMixerConfig

sdk.chains.getSupportedChains(); // e.g. ["evm:1", "evm:8453", "solana:mainnet-beta"]
sdk.chains.getChainsByFamily("evm");
sdk.chains.getChainConfig("evm:1");

// EVM
const eth = sdk.getChain("evm:1", { signer, provider });
// Solana
const solDev = sdk.getChain("solana:devnet", { wallet, connection });
```

The first call to `getChain` per `(chainKey, identity)` creates the client; subsequent calls reuse the cached instance.

### React integration (sdk-react)

`@aintivirus-ai/sdk-react` wraps this core in a context/provider:

- `MixerProvider` – wraps the app with static config.
- `MixerProviderWithWagmi` – same plus a Wagmi-based injector that:
  - Reads `chainId` / signer from Wagmi.
  - Resolves the active EVM client via:

    ```ts
    const chainKey = `evm:${chainId}`;
    const activeEvm = mixerSdkInstance.getChain(chainKey, { signer, provider });
    ```

- Hooks:
  - `useMixerConfig()` – exposes normalized config + helpers.
  - `useMixer()` – exposes the full `MixerContextValue` including `mixerSdkInstance` and `getActiveEVM`.

### Migration notes

- Prefer **`createMixerSDK` + `sdk.getChain(chainKey, context)`** for new integrations.
- Keep **chain keys** as your primary abstraction:
  - e.g. `"evm:1"`, `"evm:8453"`, `"solana:mainnet-beta"`.
- You can add a thin alias layer in your app (e.g. `"ethereum" → "evm:1"`) if you want more human-friendly names.

# @aintivirus-ai/sdk-core — Structure

Framework-agnostic Web3 logic for AintiVirus Mixer. No React; use `@aintivirus-ai/sdk-react` for hooks and provider.

**Critical rule:** Never import across chains. `evm/` must not import from `solana/`, and vice versa. Only `shared/` and `core/` may touch both.

---

## Directory layout

```
packages/sdk-core/
├── src/
│   ├── index.ts                 # Public API (exports)
│   │
│   ├── core/                    # Orchestrator (EVM + Solana)
│   │   └── createMixerSDK.ts    # createMixerSDK() → MixerSDKInstance with .evm + .solana
│   │
│   ├── shared/                   # Cross-cutting: types, errors, config, utils
│   │   ├── types/
│   │   │   └── index.ts         # Shared types (ChainType, AssetMode, configs, proof, …)
│   │   ├── errors.ts            # MixerSDKError, SignerRequiredError, …
│   │   ├── config/
│   │   │   ├── index.ts         # Re-exports
│   │   │   ├── evm.ts           # NormalizedEvmConfig, normalizeEvmConfig, getEvmChainConfig, getEvmChainIds
│   │   │   ├── solana.ts        # NormalizedSolanaConfig, normalizeSolanaConfig, getSolanaChainConfig, getSolanaNetworks
│   │   │   └── mixer.ts         # NormalizedMixerConfig, normalizeConfig
│   │   └── utils/
│   │       ├── crypto.ts        # Poseidon, bytes32, generateSecretAndNullifier, …
│   │       ├── proof.ts         # generateWithdrawalProofFromData, buildMerkleTree, …
│   │       ├── withdrawProof.ts # fetchCommitmentsAndBuildProof
│   │       ├── circuit.ts       # Circuit WASM/zkey config
│   │       └── witness_calculator.js
│   │
│   ├── evm/
│   │   ├── index.ts             # AintiVirusEVM (low-level)
│   │   ├── multicall.ts         # MULTICALL3_ADDRESS, batch read helpers
│   │   ├── subgraph/            # AintiVirusEVMSubgraph, client, queries, types
│   │   ├── subgraph.ts          # Backward-compat re-export
│   │   ├── sdk/                 # EVM SDK layer
│   │   │   ├── index.ts
│   │   │   ├── EvmSDK.ts        # Config + caching + getEVM(chainId, signer, provider)
│   │   │   ├── createEvmSDK.ts  # createEvmSDK(config) → EvmSDKInstance
│   │   │   └── types.ts         # EvmSDKInstance
│   │   └── abis/                # JSON ABIs (Factory, Mixer, Staking, Payment, WETHGateway)
│   │
│   ├── solana/
│   │   ├── index.ts             # AintiVirusSolana (low-level)
│   │   ├── sdk/                 # Solana SDK layer
│   │   │   ├── index.ts
│   │   │   ├── SolanaSDK.ts     # getSolana(network, wallet, connection)
│   │   │   ├── createSolanaSDK.ts
│   │   │   └── types.ts         # SolanaSDKInstance
│   │   ├── idl/                 # Anchor IDLs
│   │   ├── types/               # Generated Anchor types
│   │   ├── snarkjs-to-solana.d.ts
│   │   └── bs58.d.ts
│   │
├── package.json
├── tsup.config.ts
├── tsconfig.json
└── STRUCTURE.md                 # This file
```

---

## Two layers per chain

### 1. Low-level (blockchain-facing)

- **AintiVirusEVM** (`evm/index.ts`) — contracts, deposits, withdrawals, staking, etc.
- **AintiVirusSolana** (`solana/index.ts`) — Anchor programs, deposits, withdrawals, staking.

These talk directly to the chain and are used by the SDK layer.

### 2. SDK layer (config + API)

- **EvmSDK** (`evm/sdk/EvmSDK.ts`) — holds normalized EVM config, caches instances, exposes `getEVM(chainId, signer, provider)`.
- **SolanaSDK** (`solana/sdk/SolanaSDK.ts`) — holds normalized Solana config, exposes `getSolana(network, wallet, connection)`.

Consumers can use either the factories (`createEvmSDK`, `createSolanaSDK`) or the combined `createMixerSDK()` which returns an object with `evm` and `solana` SDK instances plus backward-compat `getEVM` / `getSolana`.

---

## Entry point: `src/index.ts`

- Re-exports **types** from `./shared/types`
- Re-exports **errors** from `./shared/errors`
- Re-exports **config** helpers and normalized config types from `./shared/config`
- Exports **createMixerSDK**, **MixerSDKInstance** from `./core/createMixerSDK`
- Exports **createEvmSDK**, **EvmSDKInstance** from `./evm/sdk`
- Exports **createSolanaSDK**, **SolanaSDKInstance** from `./solana/sdk`
- Exports **MULTICALL3_ADDRESS** from `./evm/multicall`
- Exports **AintiVirusSolana** from `./solana`
- Re-exports **evm/subgraph** (AintiVirusEVMSubgraph, subgraph types)
- Re-exports **shared/utils** (crypto, proof, withdrawProof)
- Exports legacy **AintiVirusSDK** class (single-chain; prefer createMixerSDK / createEvmSDK / createSolanaSDK)

---

## SDK factories

| Factory             | Returns           | Purpose                                                                                 |
| ------------------- | ----------------- | --------------------------------------------------------------------------------------- |
| **createEvmSDK**    | EvmSDKInstance    | EVM-only: getConfig(), getEvmChainIds(), getEVM(chainId, signer, provider)              |
| **createSolanaSDK** | SolanaSDKInstance | Solana-only: getConfig(), getSolanaNetworks(), getSolana(network, wallet, connection)   |
| **createMixerSDK**  | MixerSDKInstance  | Combined: .evm (EvmSDK), .solana (SolanaSDK), plus getEVM/getSolana for backward compat |

**MixerSDKInstance** also exposes:

- `evm` — EvmSDK instance (e.g. `sdk.evm.getEVM(chainId, signer, provider)`)
- `solana` — SolanaSDK instance (e.g. `sdk.solana.getSolana(network, wallet, connection)`)

---

## Config (`shared/config/`)

- **NormalizedMixerConfig**: `chains.evm` + `chains.solana` + optional `useMulticall`
- **NormalizedEvmConfig**: EVM-only normalized shape (for createEvmSDK / EvmSDK)
- **NormalizedSolanaConfig**: Solana-only normalized shape (for createSolanaSDK / SolanaSDK)

**Functions:**

- `normalizeConfig(config)` → full NormalizedMixerConfig
- `normalizeEvmConfig(config)` → NormalizedEvmConfig
- `normalizeSolanaConfig(config)` → NormalizedSolanaConfig
- `getEvmChainConfig(config, chainId)` → EvmChainConfig | undefined
- `getSolanaChainConfig(config, network)` → SolanaChainConfig | undefined
- `getEvmChainIds(config)` → number[]
- `getSolanaNetworks(config)` → string[]

---

## Caching (EVM SDK layer)

`EvmSDK.getEVM(chainId, signer, provider)` uses a cache key `{chainId}-{signerAddress|"provider"}` so that repeated calls with the same chain and wallet reuse the same `AintiVirusEVM` instance.

---

## Build output

- **tsup** writes to `dist/`: `index.js`, `index.mjs`, `index.d.ts`, `index.d.mts` (and source maps).
- Package entry points point at `dist/`; consumers use `@aintivirus-ai/sdk-core` and get the built bundle.
