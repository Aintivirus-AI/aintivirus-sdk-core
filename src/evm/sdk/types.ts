/**
 * EVM SDK layer types. Do not import from solana.
 */

import type { Signer } from "ethers";
import type { Provider } from "ethers";
import type { AintiVirusEVM } from "../index";
import type { NormalizedEvmConfig } from "../../shared/config";

/** EVM-only SDK instance (createEvmSDK). */
export interface EvmSDKInstance {
  getConfig(): NormalizedEvmConfig;
  getEvmChainIds(): number[];
  getEVM(
    chainId: number,
    signer: Signer | null,
    provider: Provider,
  ): AintiVirusEVM | null;
}
