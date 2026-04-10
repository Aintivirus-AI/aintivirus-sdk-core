import * as anchor from "@coral-xyz/anchor";
import {
  PublicKey,
  Connection,
  GetVersionedTransactionConfig,
} from "@solana/web3.js";
import {
  getAssociatedTokenAddressSync,
  createAssociatedTokenAccountIdempotentInstruction,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import {
  type DepositStatisticFilter,
  type DepositStatisticResult,
  type DepositStatisticSegment,
  TransactionResult,
  type DeployedMixer,
} from "../shared/types";
import { generateWithdrawalProofFromData } from "../shared/utils/proof";

import factoryIdlJson from "./idl/aintivirus_factory.json";
import mixerIdlJson from "./idl/aintivirus_mixer.json";
import stakingIdlJson from "./idl/aintivirus_staking.json";
import paymentIdlJson from "./idl/aintivirus_payment.json";

import type { AintivirusFactory } from "./types/aintivirus_factory";
import type { AintivirusMixer } from "./types/aintivirus_mixer";
import type { AintivirusStaking } from "./types/aintivirus_staking";
import type { AintivirusPayment } from "./types/aintivirus_payment";

import { Buffer } from "buffer";
import { poseidon2 } from "poseidon-lite";
import { getSolanaCompatibleProof } from "@aintivirus-ai/snarkjs-to-solana";
import {
  AintiVirusSolanaQueryService,
  type SolanaIndexedDeposit,
  type SolanaIndexedWithdrawal,
  type SolanaQueryPagination,
} from "./query";
import { bigIntToBytes32, computeNullifierHash } from "../shared/utils/crypto";
import { keccak256, toUtf8Bytes } from "ethers";

/** After `.rpc()`, fetch tx meta; v0 txs fail RPC without `maxSupportedTransactionVersion`. */
const FETCH_CONFIRMED_TX: GetVersionedTransactionConfig = {
  commitment: "finalized",
  maxSupportedTransactionVersion: 0,
};

function segmentToSinceMs(
  segment: DepositStatisticSegment,
): number | undefined {
  const now = Date.now();
  switch (segment) {
    case "1h":
      return now - 60 * 60 * 1000;
    case "24h":
      return now - 24 * 60 * 60 * 1000;
    case "1W":
      return now - 7 * 24 * 60 * 60 * 1000;
    case "1M":
      return now - 30 * 24 * 60 * 60 * 1000;
    case "1Y":
      return now - 365 * 24 * 60 * 60 * 1000;
    case "ALL":
      return undefined;
    default:
      return undefined;
  }
}

/**
 * Solana SDK for AintiVirus Mixer.
 * Uses asset (mint Pubkey) + amount; for SOL use wSOL mint. Config from frontend (no built-in constants).
 */
export class AintiVirusSolana {
  private factoryProgram: anchor.Program<AintivirusFactory>;
  private mixerProgram: anchor.Program<AintivirusMixer>;
  private stakingProgram: anchor.Program<AintivirusStaking>;
  private paymentProgram: anchor.Program<AintivirusPayment>;
  private connection: Connection;
  private wallet: anchor.Wallet | null;
  private wSolMint?: PublicKey;
  private queryService: AintiVirusSolanaQueryService | null = null;

  constructor(
    wallet: anchor.Wallet | null,
    connection: Connection,
    options: {
      factoryProgramId?: string;
      mixerProgramId?: string;
      stakingProgramId?: string;
      wSolMint?: string;
      paymentProgramId?: string;
      queryUrl?: string;
    },
  ) {
    this.connection = connection;
    this.wallet = wallet;

    const provider = wallet
      ? new anchor.AnchorProvider(connection, wallet, {
          commitment: "confirmed",
        })
      : ({ connection } as anchor.Provider);

    if (wallet) {
      anchor.setProvider(provider as anchor.AnchorProvider);
    }

    const factoryIdl = this.ensureIdlAddress(
      factoryIdlJson,
      options.factoryProgramId,
    ) as AintivirusFactory;
    const mixerIdl = this.ensureIdlAddress(
      mixerIdlJson,
      options.mixerProgramId,
    ) as AintivirusMixer;
    const stakingIdl = this.ensureIdlAddress(
      stakingIdlJson,
      options.stakingProgramId,
    ) as AintivirusStaking;
    const paymentIdl = this.ensureIdlAddress(
      paymentIdlJson,
      options.paymentProgramId,
    ) as AintivirusPayment;

    this.factoryProgram = new anchor.Program(factoryIdl, provider);
    this.mixerProgram = new anchor.Program(mixerIdl, provider);
    this.stakingProgram = new anchor.Program(stakingIdl, provider);
    this.paymentProgram = new anchor.Program(paymentIdl, provider);

    if (options.wSolMint) {
      this.wSolMint = new PublicKey(options.wSolMint);
    }
    if (options.queryUrl) {
      this.queryService = new AintiVirusSolanaQueryService({
        endpoint: options.queryUrl,
      });
    }
  }

  getQueryService(): AintiVirusSolanaQueryService | null {
    return this.queryService;
  }

  private requireWallet(): anchor.Wallet {
    if (!this.wallet) {
      throw new Error(
        "Wallet is required for this Solana operation, but no wallet was provided.",
      );
    }
    return this.wallet;
  }

  /**
   * Segment-based pool deposit stats from the configured query service (read-only).
   */
  async getDepositStatisticByFilter(
    filter: DepositStatisticFilter,
  ): Promise<DepositStatisticResult> {
    if (!this.queryService) {
      return { depositsInRange: BigInt(0) };
    }
    const countInRange = await this.queryService.tallyDepositsByMixer(
      filter.poolAddress,
      {
        sinceMs: segmentToSinceMs(filter.segment),
      },
    );
    return {
      depositsInRange: BigInt(countInRange),
    };
  }

  private ensureIdlAddress(idlJson: any, overrideAddress?: string): anchor.Idl {
    const programAddress =
      overrideAddress || idlJson.metadata?.address || idlJson.address;
    if (!programAddress) {
      throw new Error(
        `IDL missing program address. Expected 'address' or pass overrideAddress.`,
      );
    }

    return {
      ...idlJson,
      address: programAddress,
      metadata: {
        ...(idlJson.metadata || {}),
        address: programAddress,
      },
    } as anchor.Idl;
  }

  /** Mint / asset address: base58 string or PublicKey (EVM-parity: string address). */
  private toAssetPublicKey(asset: string | PublicKey): PublicKey {
    return asset instanceof PublicKey ? asset : new PublicKey(asset);
  }

  /** Optional partner wallet from base58 string (omit / empty = none; EVM-parity: same optional string). */
  private parseOptionalPartnerPubkey(
    partner?: string | PublicKey | null,
  ): PublicKey | null {
    if (partner == null) return null;
    if (partner instanceof PublicKey) return partner;
    const t = partner.trim();
    if (!t) return null;
    try {
      return new PublicKey(t);
    } catch {
      return null;
    }
  }

  setWSolMint(wSolMint: PublicKey): void {
    this.wSolMint = wSolMint;
  }

  /**
   * Normalize orderId to 32 bytes for Solana payment PDA derivation.
   * Mirrors EVM behavior: if already 0x + 64 hex, use as-is; otherwise keccak256(utf8(orderId)).
   */
  private static normalizeOrderIdToBytes32(orderId: string): Uint8Array {
    const trimmed = orderId.trim();
    const hex = /^0x[0-9a-fA-F]{64}$/.test(trimmed)
      ? trimmed.toLowerCase()
      : keccak256(toUtf8Bytes(trimmed));
    const raw = hex.startsWith("0x") ? hex.slice(2) : hex;
    return Uint8Array.from(Buffer.from(raw, "hex"));
  }

  /**
   * Pay for an order in SOL (native). Buyer is recorded as the passed pubkey.
   * Note: This transfers SOL to treasury and records a payment PDA.
   */
  async payWithSol(
    orderId: string,
    buyer: string,
    amountLamports: bigint,
  ): Promise<TransactionResult> {
    if (amountLamports <= BigInt(0)) throw new Error("Amount must be positive");
    const wallet = this.requireWallet();
    const cfg = await this.getPaymentConfig();
    if (!cfg)
      throw new Error(
        "Payment program is not configured on this Solana network",
      );
    const [paymentConfigPda] = this.getPaymentConfigPda();
    const orderIdBytes = Array.from(
      AintiVirusSolana.normalizeOrderIdToBytes32(orderId),
    );
    const buyerPk = new PublicKey(buyer);
    const treasuryPk = new PublicKey(cfg.treasury);

    const [paymentRecord] = PublicKey.findProgramAddressSync(
      [Buffer.from("payment"), Buffer.from(orderIdBytes)],
      this.paymentProgram.programId,
    );

    const tx = await this.paymentProgram.methods
      .recordPaymentSol(
        orderIdBytes,
        buyerPk,
        new anchor.BN(amountLamports.toString()),
      )
      .accounts({
        paymentConfig: paymentConfigPda,
        payer: wallet.publicKey,
        sender: wallet.publicKey,
        treasury: treasuryPk,
        paymentRecord,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .rpc({ commitment: "finalized" });

    const txDetails = await this.connection.getTransaction(
      tx,
      FETCH_CONFIRMED_TX,
    );
    return { txHash: tx, blockTime: txDetails?.blockTime ?? undefined };
  }

  /**
   * Pay for an order in SPL token. Buyer is recorded as the passed pubkey.
   * Ensures treasury ATA exists (idempotent) and then transfers + records payment.
   */
  async payWithSpl(
    orderId: string,
    mint: string,
    buyer: string,
    amount: bigint,
  ): Promise<TransactionResult> {
    if (amount <= BigInt(0)) throw new Error("Amount must be positive");
    const wallet = this.requireWallet();
    const cfg = await this.getPaymentConfig();
    if (!cfg)
      throw new Error(
        "Payment program is not configured on this Solana network",
      );

    const mintPk = new PublicKey(mint);
    const buyerPk = new PublicKey(buyer);
    const treasuryPk = new PublicKey(cfg.treasury);

    const [paymentConfigPda] = this.getPaymentConfigPda();
    const orderIdBytes = Array.from(
      AintiVirusSolana.normalizeOrderIdToBytes32(orderId),
    );
    const [paymentRecord] = PublicKey.findProgramAddressSync(
      [Buffer.from("payment"), Buffer.from(orderIdBytes)],
      this.paymentProgram.programId,
    );

    const senderTokenAccount = getAssociatedTokenAddressSync(
      mintPk,
      wallet.publicKey,
    );
    const treasuryTokenAccount = getAssociatedTokenAddressSync(
      mintPk,
      treasuryPk,
    );

    const ensureTreasuryAtaIx =
      createAssociatedTokenAccountIdempotentInstruction(
        wallet.publicKey,
        treasuryTokenAccount,
        treasuryPk,
        mintPk,
      );

    const tx = await this.paymentProgram.methods
      .recordPaymentSpl(orderIdBytes, buyerPk, new anchor.BN(amount.toString()))
      .accounts({
        paymentConfig: paymentConfigPda,
        payer: wallet.publicKey,
        sender: wallet.publicKey,
        paymentRecord,
        senderTokenAccount,
        treasuryTokenAccount,
        mint: mintPk,
        tokenProgram: TOKEN_PROGRAM_ID,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .preInstructions([ensureTreasuryAtaIx])
      .rpc();

    const txDetails = await this.connection.getTransaction(
      tx,
      FETCH_CONFIRMED_TX,
    );
    return { txHash: tx, blockTime: txDetails?.blockTime ?? undefined };
  }

  /**
   * Chain-agnostic order payment API (matches EVM signature).
   * - If tokenOrMint matches configured wSOL mint, pays in native SOL.
   * - Otherwise, pays in SPL token (mint must be allowed on-chain).
   */
  async payOrder(
    orderId: string,
    tokenOrMint: string,
    buyer: string,
    amount: bigint,
  ): Promise<TransactionResult> {
    const t = tokenOrMint?.trim();
    if (!t) throw new Error("Token mint is required");
    if (this.wSolMint && t === this.wSolMint.toBase58()) {
      return this.payWithSol(orderId, buyer, amount);
    }
    return this.payWithSpl(orderId, t, buyer, amount);
  }

  /** Factory config PDA (seeds: "factory_config") */
  private getFactoryConfigPda(): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("factory_config")],
      this.factoryProgram.programId,
    );
  }

  /** Payment config PDA (seeds: "payment_config") */
  private getPaymentConfigPda(): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("payment_config")],
      this.paymentProgram.programId,
    );
  }

  /**
   * Fetch payment config (treasury, authority, allowed mints).
   * Returns null if payment program isn't configured or account isn't initialized.
   */
  async getPaymentConfig(): Promise<{
    treasury: string;
    authority: string;
    factory: string;
    allowedMints: string[];
  } | null> {
    if (!this.paymentProgram) return null;
    const [paymentConfigPda] = this.getPaymentConfigPda();
    try {
      const cfg =
        await this.paymentProgram.account.paymentConfig.fetch(paymentConfigPda);
      const allowedMintsLen = Number((cfg as any).allowedMintsLen ?? 0);
      const allowedMintsAll = ((cfg as any).allowedMints ?? []) as PublicKey[];
      const allowedMints = allowedMintsAll
        .slice(0, Math.max(0, allowedMintsLen))
        .map((pk) => new PublicKey(pk).toBase58());
      return {
        treasury: new PublicKey((cfg as any).treasury).toBase58(),
        authority: new PublicKey((cfg as any).authority).toBase58(),
        factory: new PublicKey((cfg as any).factory).toBase58(),
        allowedMints,
      };
    } catch {
      return null;
    }
  }

  /**
   * Get allowed payment mints (SPL). Note: SOL is always accepted by the program.
   */
  async getAllowedPaymentMints(): Promise<string[]> {
    const cfg = await this.getPaymentConfig();
    return cfg?.allowedMints ?? [];
  }

  /**
   * List allowed payment tokens for UI selection.
   * Solana uses SPL mint addresses (base58). (SOL is accepted on-chain but is not an SPL mint.)
   */
  async getPaymentTokens(): Promise<string[]> {
    return this.getAllowedPaymentMints();
  }

  /**
   * Check if a mint is allowed for payment (SPL). SOL is always accepted on-chain.
   */
  async isAllowedToken(tokenOrMint: string): Promise<boolean> {
    const t = tokenOrMint.trim();
    if (!t) return false;
    const mints = await this.getAllowedPaymentMints();
    return mints.some((m) => m === t);
  }

  /**
   * Add or remove an allowed SPL mint for payments (authority only).
   * Mirrors EVM shape: (token, allowed) -> TransactionResult.
   */
  async updateAllowedToken(
    tokenOrMint: string,
    allowed: boolean,
  ): Promise<TransactionResult> {
    const mintStr = tokenOrMint.trim();
    if (!mintStr) throw new Error("Token mint is required");

    const wallet = this.requireWallet();
    const [paymentConfigPda] = this.getPaymentConfigPda();
    const current = await this.getAllowedPaymentMints();
    const set = new Set(current);
    if (allowed) set.add(mintStr);
    else set.delete(mintStr);
    const nextMints = [...set].map((m) => new PublicKey(m));

    const tx = await this.paymentProgram.methods
      .setAllowedPayments(nextMints)
      .accounts({
        paymentConfig: paymentConfigPda,
        authority: wallet.publicKey,
      } as any)
      .rpc();

    const txDetails = await this.connection.getTransaction(
      tx,
      FETCH_CONFIRMED_TX,
    );
    return { txHash: tx, blockTime: txDetails?.blockTime ?? undefined };
  }

  /** Mixer pool PDA: seeds ["mixer_pool", amount, asset] */
  private getMixerPoolPda(
    asset: PublicKey,
    amount: bigint,
  ): [PublicKey, number] {
    const amountBuffer = Buffer.allocUnsafe(8);
    amountBuffer.writeBigUInt64LE(amount, 0);
    return PublicKey.findProgramAddressSync(
      [Buffer.from("mixer_pool"), amountBuffer, asset.toBuffer()],
      this.factoryProgram.programId,
    );
  }

  /** Single mixer config PDA on mixer program */
  private getMixerConfigPda(): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("mixer_config")],
      this.mixerProgram.programId,
    );
  }

  /** Mixer account PDA: seeds ["mixer", asset, amount] */
  private getMixerPda(asset: PublicKey, amount: bigint): [PublicKey, number] {
    const amountBuffer = Buffer.allocUnsafe(8);
    amountBuffer.writeBigUInt64LE(amount, 0);
    return PublicKey.findProgramAddressSync(
      [Buffer.from("mixer"), asset.toBuffer(), amountBuffer],
      this.mixerProgram.programId,
    );
  }

  /** Merkle tree PDA: seeds ["merkle_tree", mixer] */
  private getMerkleTreePda(mixerPda: PublicKey): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("merkle_tree"), mixerPda.toBuffer()],
      this.mixerProgram.programId,
    );
  }

  /** Factory SOL vault PDA */
  private getFactorySolVaultPda(): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("factory_sol_vault")],
      this.factoryProgram.programId,
    );
  }

  /** Staking config PDA */
  private getStakingConfigPda(): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("staking_config")],
      this.stakingProgram.programId,
    );
  }

  /** Season PDA: seeds ["season", season_id] */
  private getSeasonPda(seasonId: bigint): [PublicKey, number] {
    const seasonIdBuffer = Buffer.allocUnsafe(8);
    seasonIdBuffer.writeBigUInt64LE(seasonId, 0);
    return PublicKey.findProgramAddressSync(
      [Buffer.from("season"), seasonIdBuffer],
      this.stakingProgram.programId,
    );
  }

  /** Staker record PDA: seeds ["staker_record", staker, asset] */
  private getStakerRecordPda(
    staker: PublicKey,
    asset: PublicKey,
  ): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("staker_record"), staker.toBuffer(), asset.toBuffer()],
      this.stakingProgram.programId,
    );
  }

  /** Season claimed PDA: seeds ["season_claimed", staker, season_id, asset] */
  private getSeasonClaimedPda(
    staker: PublicKey,
    seasonId: bigint,
    asset: PublicKey,
  ): [PublicKey, number] {
    const seasonIdBuffer = Buffer.allocUnsafe(8);
    seasonIdBuffer.writeBigUInt64LE(seasonId, 0);
    return PublicKey.findProgramAddressSync(
      [
        Buffer.from("season_claimed"),
        staker.toBuffer(),
        seasonIdBuffer,
        asset.toBuffer(),
      ],
      this.stakingProgram.programId,
    );
  }

  private async hasClaimedForAsset(
    address: string,
    seasonId: bigint,
    asset: PublicKey,
  ): Promise<boolean> {
    const stakerPubkey = new PublicKey(address);
    const [claimPda] = this.getSeasonClaimedPda(stakerPubkey, seasonId, asset);
    try {
      await this.stakingProgram.account.seasonClaimed.fetch(claimPda);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Check if user has claimed rewards for a season and asset.
   */
  async hasClaimed(
    address: string,
    seasonId: bigint,
    assetAddress: string | PublicKey,
  ): Promise<boolean> {
    const asset = this.toAssetPublicKey(assetAddress);
    return this.hasClaimedForAsset(address, seasonId, asset);
  }

  /** Commitment checker PDA (mixer program): ["commitment", mixer, commitment] */
  private getCommitmentCheckerPda(
    mixerPda: PublicKey,
    commitment: Buffer,
  ): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("commitment"), mixerPda.toBuffer(), commitment],
      this.mixerProgram.programId,
    );
  }

  /** Nullifier hash checker PDA: seeds ["nullifier_hash", mixer, nullifier_hash] */
  private getNullifierHashCheckerPda(
    mixerPda: PublicKey,
    nullifierHash: Buffer,
  ): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("nullifier_hash"), mixerPda.toBuffer(), nullifierHash],
      this.mixerProgram.programId,
    );
  }

  /** Season asset PDA: seeds ["season_asset", season, asset] */
  private getSeasonAssetPda(
    seasonPda: PublicKey,
    asset: PublicKey,
  ): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("season_asset"), seasonPda.toBuffer(), asset.toBuffer()],
      this.stakingProgram.programId,
    );
  }

  /** Asset stake state PDA (staking program): seeds ["asset_stake_state", asset] */
  private getAssetStakeStatePda(asset: PublicKey): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("asset_stake_state"), asset.toBuffer()],
      this.stakingProgram.programId,
    );
  }

  /**
   * Get all deployed mixer pools from the factory (mixerPool accounts).
   * Returns mixer pool address, amount, asset (mint), mixer PDA, and giftCardEnabled for each.
   */
  async getDeployedMixers(): Promise<DeployedMixer[]> {
    if (this.queryService) {
      try {
        return await this.queryService.getDeployedMixers();
      } catch {
        return [];
      }
    }
    return [];
  }

  async getDepositsByMixer(
    mixer: string,
    pagination?: SolanaQueryPagination,
  ): Promise<SolanaIndexedDeposit[]> {
    if (!this.queryService) return [];
    return this.queryService.getDepositsByMixer(mixer, pagination);
  }

  async getWithdrawals(
    pagination?: SolanaQueryPagination,
  ): Promise<SolanaIndexedWithdrawal[]> {
    if (!this.queryService) return [];
    return this.queryService.getWithdrawals(pagination);
  }

  /**
   * Fetch commitments for a pool in chronological order.
   * Uses indexer deposits (sorted by tx date) and reads `nextIndex` from the Merkle tree account
   * so the rebuilt tree matches the program (required for a valid withdrawal root).
   */
  async getCommitmentsForPool(
    asset: PublicKey,
    amount: bigint,
  ): Promise<bigint[]> {
    if (!this.queryService) {
      throw new Error(
        "Solana query service is not configured; set options.queryUrl.",
      );
    }

    const mixer = await this.getMixer(asset, amount);
    const [merkleTreePda] = this.getMerkleTreePda(mixer);

    const merkleTree =
      await this.mixerProgram.account.merkleTreeWithHistory.fetch(
        merkleTreePda,
      );
    const nextIndex = BigInt(merkleTree.nextIndex.toString());

    if (nextIndex === BigInt(0)) {
      return [];
    }

    const leafCount = Number(nextIndex);
    if (!Number.isSafeInteger(leafCount)) {
      throw new Error(
        "Mixer tree nextIndex is too large for this JavaScript client.",
      );
    }

    const deposits = await this.queryService.getDepositsByMixerAll(
      mixer.toBase58(),
      { minCount: leafCount, pageSize: 500 },
    );

    if (deposits.length < leafCount) {
      throw new Error(
        `Indexer is missing deposits (${deposits.length}/${leafCount} available). ` +
          `Cannot rebuild the Merkle tree for withdrawal; wait for indexer sync or check the query service.`,
      );
    }

    return deposits.slice(0, leafCount).map((d) => BigInt(d.commitment));
  }

  /**
   * Recipient input for the circuit: Poseidon(high16, low16) of the Solana pubkey (matches Anchor test script).
   */
  private static recipientPoseidonHash(recipientPubkey: PublicKey): bigint {
    const pkBytes = recipientPubkey.toBuffer();
    const a = BigInt("0x" + pkBytes.subarray(0, 16).toString("hex"));
    const b = BigInt("0x" + pkBytes.subarray(16, 32).toString("hex"));
    return poseidon2([a, b]);
  }

  /**
   * Format withdrawal proof for Solana program (same as Anchor test script).
   * Must use getSolanaCompatibleProof(proof, publicSignals) then Buffer.concat([proofA, proofB, proofC, ...publicInputs]).
   */
  private static async formatProofForSolana(
    proof: any,
    pubSignals: bigint[],
  ): Promise<Buffer> {
    const {
      proofA,
      proofB,
      proofC,
      publicSignals: publicInputs,
    } = await getSolanaCompatibleProof(proof, pubSignals);
    const instructionData = Buffer.concat([
      proofA,
      proofB,
      proofC,
      ...publicInputs,
    ]);
    return instructionData;
  }

  /**
   * Withdraw using secret/nullifier/recipient: fetches commitments from chain (no subgraph),
   * builds proof (recipient = Poseidon hash of pubkey, same as Anchor test), and submits withdraw.
   */
  async withdrawWithCredentials(
    asset: string,
    amount: bigint,
    secret: bigint,
    nullifier: bigint,
    recipient: string,
    fee?: bigint,
    relayer?: string,
  ): Promise<TransactionResult> {
    const assetPubkey = new PublicKey(asset);
    const commitments = await this.getCommitmentsForPool(assetPubkey, amount);
    if (commitments.length === 0) {
      throw new Error(
        "No deposits found for this pool; cannot build merkle tree. Deposit first.",
      );
    }
    const recipientPubkey = new PublicKey(recipient);
    const relayerPubkey = relayer ? new PublicKey(relayer) : undefined;
    const recipientInputValue =
      AintiVirusSolana.recipientPoseidonHash(recipientPubkey).toString();
    const { proof, pubSignals } = await generateWithdrawalProofFromData({
      secret,
      nullifier,
      recipient: recipientInputValue,
      commitments,
      fee: fee ?? BigInt(0),
      relayer: relayer ?? undefined,
    });
    const instructionData = await AintiVirusSolana.formatProofForSolana(
      proof,
      pubSignals,
    );
    const nullifierHash =
      proof.length >= 288
        ? Buffer.from(proof.subarray(256, 288))
        : bigIntToBytes32(computeNullifierHash(nullifier));

    return this.withdraw(
      assetPubkey,
      amount,
      instructionData,
      BigInt(nullifierHash.toString("hex")),
      recipientPubkey,
      relayerPubkey,
    );
  }

  /**
   * Get mixer pubkey for (asset, amount). Asset = mint (use wSOL mint for SOL).
   */
  async getMixer(asset: PublicKey, amount: bigint): Promise<PublicKey> {
    const [mixerPoolPda] = this.getMixerPoolPda(asset, amount);
    try {
      const mixerPubkey = await this.factoryProgram.methods
        .getMixer(new anchor.BN(amount.toString()), asset)
        .accounts({ mixerPool: mixerPoolPda })
        .view();
      return mixerPubkey as PublicKey;
    } catch {
      throw new Error(
        `Mixer not found for asset ${asset.toBase58()}, amount ${amount}`,
      );
    }
  }

  async mixerExists(
    asset: string | PublicKey,
    amount: bigint,
  ): Promise<boolean> {
    const pk = this.toAssetPublicKey(asset);
    try {
      await this.getMixer(pk, amount);
      return true;
    } catch {
      return false;
    }
  }

  /** @internal */
  private async depositInternal(
    asset: PublicKey,
    amount: bigint,
    commitment: bigint,
    partnerWallet?: PublicKey | null,
  ): Promise<TransactionResult> {
    const [factoryConfigPda] = this.getFactoryConfigPda();
    const [mixerPoolPda] = this.getMixerPoolPda(asset, amount);
    const [mixerPda] = this.getMixerPda(asset, amount);
    const [mixerConfigPda] = this.getMixerConfigPda();
    const [merkleTreePda] = this.getMerkleTreePda(mixerPda);
    // Program expects exactly 32 bytes: take low 32 bytes of commitment (64 hex chars)
    const commitmentHex = commitment.toString(16).padStart(64, "0").slice(-64);
    let commitmentBytes = Buffer.from(commitmentHex, "hex");
    if (commitmentBytes.length !== 32) {
      const padded = Buffer.alloc(32, 0);
      commitmentBytes.copy(padded, 32 - commitmentBytes.length);
      commitmentBytes = padded;
    }
    const [commitmentCheckerPda] = this.getCommitmentCheckerPda(
      mixerPda,
      commitmentBytes,
    );

    const vaultTokenAccount = getAssociatedTokenAddressSync(
      asset,
      factoryConfigPda,
      true,
    );

    const factoryConfig =
      await this.factoryProgram.account.factoryConfig.fetch(factoryConfigPda);
    const feeCollector = new PublicKey(factoryConfig.feeCollector);
    const stakingConfig = await this.stakingProgram.account.stakingConfig.fetch(
      this.getStakingConfigPda()[0],
    );
    const currentSeasonId = BigInt(stakingConfig.currentStakeSeason.toString());
    const [seasonPda] = this.getSeasonPda(currentSeasonId);
    const [assetStakeStatePda] = this.getAssetStakeStatePda(asset);
    const [seasonAssetPda] = this.getSeasonAssetPda(seasonPda, asset);

    const isSol = this.wSolMint && asset.equals(this.wSolMint);
    const accountsBase = {
      factoryConfig: factoryConfigPda,
      vaultTokenAccount,
      mixerConfig: mixerConfigPda,
      mixer: mixerPda,
      mixerPool: mixerPoolPda,
      merkleTree: merkleTreePda,
      commitmentChecker: commitmentCheckerPda,
      user: this.requireWallet().publicKey,
      stakingConfig: this.getStakingConfigPda()[0],
      season: seasonPda,
      assetStakeState: assetStakeStatePda,
      seasonAsset: seasonAssetPda,
      mixerProgram: this.mixerProgram.programId,
      stakingProgram: this.stakingProgram.programId,
    };

    if (isSol) {
      const [factorySolVaultPda] = this.getFactorySolVaultPda();
      const tx = await this.factoryProgram.methods
        .depositSol(
          new anchor.BN(amount.toString()),
          Array.from(commitmentBytes),
          asset,
        )
        .accounts({
          ...accountsBase,
          feeCollector,
          partner: partnerWallet ?? null,
          partnerWallet: partnerWallet ?? null,
          factorySolVault: factorySolVaultPda,
          systemProgram: anchor.web3.SystemProgram.programId,
        } as any)
        .rpc({ commitment: "finalized" });
      const txDetails = await this.connection.getTransaction(
        tx,
        FETCH_CONFIRMED_TX,
      );
      return { txHash: tx, blockTime: txDetails?.blockTime ?? undefined };
    }

    const userTokenAccount = getAssociatedTokenAddressSync(
      asset,
      this.requireWallet().publicKey,
    );
    const feeCollectorTokenAccount = getAssociatedTokenAddressSync(
      asset,
      feeCollector,
    );
    const partnerTokenAccount = partnerWallet
      ? getAssociatedTokenAddressSync(asset, partnerWallet)
      : undefined;
    const tx = await this.factoryProgram.methods
      .depositSpl(
        new anchor.BN(amount.toString()),
        Array.from(commitmentBytes),
        asset,
      )
      .accounts({
        ...accountsBase,
        userTokenAccount,
        feeCollectorTokenAccount,
        partner: partnerWallet ?? null,
        partnerWallet: partnerWallet ?? null,
        partnerTokenAccount: partnerTokenAccount ?? null,
        tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .rpc({ commitment: "finalized" });
    const txDetails = await this.connection.getTransaction(
      tx,
      FETCH_CONFIRMED_TX,
    );
    return { txHash: tx, blockTime: txDetails?.blockTime ?? undefined };
  }

  /**
   * Deposit into (asset, amount) pool. Asset = mint base58 or PublicKey (use wSOL for SOL).
   * Same shape as EVM: optional partner address string (base58); omit or empty = no partner.
   */
  async deposit(
    assetAddress: string | PublicKey,
    amount: bigint,
    commitment: bigint,
    partnerAddress?: string | PublicKey,
  ): Promise<TransactionResult> {
    const asset = this.toAssetPublicKey(assetAddress);
    const partnerWallet = this.parseOptionalPartnerPubkey(
      partnerAddress ?? null,
    );
    return this.depositInternal(asset, amount, commitment, partnerWallet);
  }

  /**
   * Withdraw from the mixer. Asset = mint (use wSOL mint for SOL).
   */
  async withdraw(
    asset: PublicKey,
    amount: bigint,
    instructionData: Buffer,
    nullifierHash: bigint,
    recipient?: PublicKey,
    relayer?: PublicKey,
  ): Promise<TransactionResult> {
    const recipientPubkey = recipient ?? this.requireWallet().publicKey;
    const [factoryConfigPda] = this.getFactoryConfigPda();
    const [mixerPda] = this.getMixerPda(asset, amount);
    const [mixerConfigPda] = this.getMixerConfigPda();
    const [merkleTreePda] = this.getMerkleTreePda(mixerPda);
    const nullifierHashHex = nullifierHash.toString(16).padStart(64, "0");
    const nullifierHashBytes = Buffer.from(nullifierHashHex, "hex");
    const [nullifierHashCheckerPda] = this.getNullifierHashCheckerPda(
      mixerPda,
      nullifierHashBytes,
    );
    const vaultTokenAccount = getAssociatedTokenAddressSync(
      asset,
      factoryConfigPda,
      true,
    );
    const recipientTokenAccount = getAssociatedTokenAddressSync(
      asset,
      recipientPubkey,
    );
    const isSol = this.wSolMint && asset.equals(this.wSolMint);
    const [factorySolVaultPda] = this.getFactorySolVaultPda();
    const relayerTokenAccount = relayer
      ? getAssociatedTokenAddressSync(asset, relayer)
      : undefined;

    // SPL withdrawals require an initialized ATA for the mint; create idempotently if missing.
    const preInstructions = [
      createAssociatedTokenAccountIdempotentInstruction(
        this.requireWallet().publicKey,
        recipientTokenAccount,
        recipientPubkey,
        asset,
      ),
    ];
    if (relayer && relayerTokenAccount) {
      preInstructions.push(
        createAssociatedTokenAccountIdempotentInstruction(
          this.requireWallet().publicKey,
          relayerTokenAccount,
          relayer,
          asset,
        ),
      );
    }

    const tx = await this.factoryProgram.methods
      .withdraw(
        new anchor.BN(amount.toString()),
        instructionData,
        Array.from(nullifierHashBytes),
        asset,
      )
      .accounts({
        factoryConfig: factoryConfigPda,
        vaultTokenAccount,
        mixerConfig: mixerConfigPda,
        mixer: mixerPda,
        merkleTree: merkleTreePda,
        nullifierHashChecker: nullifierHashCheckerPda,
        recipient: recipientPubkey,
        payer: this.requireWallet().publicKey,
        recipientTokenAccount,
        factorySolVault: isSol ? factorySolVaultPda : null,
        relayer: relayer ?? null,
        relayerTokenAccount: relayerTokenAccount ?? null,
        mixerProgram: this.mixerProgram.programId,
        tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .preInstructions(preInstructions)
      .rpc({ commitment: "finalized" });

    const txDetails = await this.connection.getTransaction(
      tx,
      FETCH_CONFIRMED_TX,
    );
    return {
      txHash: tx,
      blockTime: txDetails?.blockTime ?? undefined,
    };
  }

  /**
   * Stake into current season. Asset = mint (use wSolMint for SOL).
   */
  async stake(
    assetAddress: string | PublicKey,
    amount: bigint,
  ): Promise<TransactionResult> {
    const asset = this.toAssetPublicKey(assetAddress);
    const [factoryConfigPda] = this.getFactoryConfigPda();
    const stakingConfig = await this.stakingProgram.account.stakingConfig.fetch(
      this.getStakingConfigPda()[0],
    );
    const currentSeasonId = BigInt(stakingConfig.currentStakeSeason.toString());
    const [currentSeasonPda] = this.getSeasonPda(currentSeasonId);
    const [assetStakeStatePda] = this.getAssetStakeStatePda(asset);
    const [seasonAssetPda] = this.getSeasonAssetPda(currentSeasonPda, asset);
    const [stakerRecordPda] = this.getStakerRecordPda(
      this.requireWallet().publicKey,
      asset,
    );
    const vaultTokenAccount = getAssociatedTokenAddressSync(
      asset,
      factoryConfigPda,
      true,
    );
    const userTokenAccount = getAssociatedTokenAddressSync(
      asset,
      this.requireWallet().publicKey,
    );
    const isSol = this.wSolMint && asset.equals(this.wSolMint);
    const [factorySolVaultPda] = this.getFactorySolVaultPda();

    const tx = await this.factoryProgram.methods
      .stake(asset, new anchor.BN(amount.toString()))
      .accounts({
        factoryConfig: factoryConfigPda,
        vaultTokenAccount,
        user: this.requireWallet().publicKey,
        userTokenAccount: isSol ? null : userTokenAccount,
        stakingConfig: this.getStakingConfigPda()[0],
        currentStakeSeason: currentSeasonPda,
        assetStakeState: assetStakeStatePda,
        seasonAsset: seasonAssetPda,
        stakerRecord: stakerRecordPda,
        factorySolVault: isSol ? factorySolVaultPda : null,
        stakingProgram: this.stakingProgram.programId,
        tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .rpc({ commitment: "finalized" });

    const txDetails = await this.connection.getTransaction(
      tx,
      FETCH_CONFIRMED_TX,
    );
    return { txHash: tx, blockTime: txDetails?.blockTime ?? undefined };
  }

  /**
   * Claim rewards for (asset, seasonId).
   */
  async claim(
    assetAddress: string | PublicKey,
    seasonId: bigint,
  ): Promise<TransactionResult> {
    const asset = this.toAssetPublicKey(assetAddress);
    const [factoryConfigPda] = this.getFactoryConfigPda();
    const [seasonPda] = this.getSeasonPda(seasonId);
    const [seasonAssetPda] = this.getSeasonAssetPda(seasonPda, asset);
    const [stakerRecordPda] = this.getStakerRecordPda(
      this.requireWallet().publicKey,
      asset,
    );
    const [seasonClaimedPda] = this.getSeasonClaimedPda(
      this.requireWallet().publicKey,
      seasonId,
      asset,
    );
    const vaultTokenAccount = getAssociatedTokenAddressSync(
      asset,
      factoryConfigPda,
      true,
    );
    const stakerTokenAccount = getAssociatedTokenAddressSync(
      asset,
      this.requireWallet().publicKey,
    );
    const isSol = this.wSolMint && asset.equals(this.wSolMint);
    const [factorySolVaultPda] = this.getFactorySolVaultPda();

    const tx = await this.factoryProgram.methods
      .claim(asset, new anchor.BN(seasonId.toString()))
      .accounts({
        factoryConfig: factoryConfigPda,
        vaultTokenAccount,
        staker: this.requireWallet().publicKey,
        stakerTokenAccount,
        stakingConfig: this.getStakingConfigPda()[0],
        season: seasonPda,
        seasonAsset: seasonAssetPda,
        stakerRecord: stakerRecordPda,
        seasonClaimed: seasonClaimedPda,
        factorySolVault: isSol ? factorySolVaultPda : null,
        stakingProgram: this.stakingProgram.programId,
        tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .rpc({ commitment: "finalized" });

    const txDetails = await this.connection.getTransaction(
      tx,
      FETCH_CONFIRMED_TX,
    );
    return { txHash: tx, blockTime: txDetails?.blockTime ?? undefined };
  }

  /**
   * Unstake for asset. Requires all completed seasons to be claimed first.
   */
  async unstake(assetAddress: string | PublicKey): Promise<TransactionResult> {
    const asset = this.toAssetPublicKey(assetAddress);
    const wallet = this.requireWallet();
    const [factoryConfigPda] = this.getFactoryConfigPda();
    const stakingConfig = await this.stakingProgram.account.stakingConfig.fetch(
      this.getStakingConfigPda()[0],
    );
    const currentSeasonId = BigInt(stakingConfig.currentStakeSeason.toString());
    const [currentSeasonPda] = this.getSeasonPda(currentSeasonId);
    const [assetStakeStatePda] = this.getAssetStakeStatePda(asset);
    const [currentSeasonAssetPda] = this.getSeasonAssetPda(
      currentSeasonPda,
      asset,
    );
    const [stakerRecordPda] = this.getStakerRecordPda(wallet.publicKey, asset);
    const stakerRecord =
      await this.stakingProgram.account.stakerRecord.fetch(stakerRecordPda);
    const stakedSeasonId = BigInt(stakerRecord.seasonId.toString());
    const [stakedSeasonPda] = this.getSeasonPda(stakedSeasonId);
    const vaultTokenAccount = getAssociatedTokenAddressSync(
      asset,
      factoryConfigPda,
      true,
    );
    const stakerTokenAccount = getAssociatedTokenAddressSync(
      asset,
      wallet.publicKey,
    );
    const isSol = this.wSolMint && asset.equals(this.wSolMint);
    const [factorySolVaultPda] = this.getFactorySolVaultPda();

    const preInstructions = [
      createAssociatedTokenAccountIdempotentInstruction(
        wallet.publicKey,
        stakerTokenAccount,
        wallet.publicKey,
        asset,
      ),
    ];

    const tx = await this.factoryProgram.methods
      .unstake(asset)
      .accounts({
        factoryConfig: factoryConfigPda,
        vaultTokenAccount,
        staker: wallet.publicKey,
        stakerTokenAccount,
        stakingConfig: this.getStakingConfigPda()[0],
        currentSeason: currentSeasonPda,
        assetStakeState: assetStakeStatePda,
        currentSeasonAsset: currentSeasonAssetPda,
        stakedSeason: stakedSeasonPda,
        stakerRecord: stakerRecordPda,
        factorySolVault: isSol ? factorySolVaultPda : null,
        stakingProgram: this.stakingProgram.programId,
        tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .preInstructions(preInstructions)
      .rpc({ commitment: "finalized" });

    const txDetails = await this.connection.getTransaction(
      tx,
      FETCH_CONFIRMED_TX,
    );
    return { txHash: tx, blockTime: txDetails?.blockTime ?? undefined };
  }

  async getCurrentStakeSeason(): Promise<bigint> {
    try {
      const stakingConfig =
        await this.stakingProgram.account.stakingConfig.fetch(
          this.getStakingConfigPda()[0],
        );
      return BigInt(stakingConfig.currentStakeSeason.toString());
    } catch {
      return BigInt(0);
    }
  }

  /** Alias of {@link getCurrentStakeSeason} (same input/output). */
  async getCurrentSeason(): Promise<bigint> {
    return this.getCurrentStakeSeason();
  }

  /**
   * Initialize factory config (admin). EVM: constructor.
   */
  async initialize(
    feeBps: bigint,
    feeCollector: PublicKey,
    rewardsShareBps: bigint,
  ): Promise<TransactionResult> {
    const [factoryConfigPda] = this.getFactoryConfigPda();
    const [factorySolVaultPda] = this.getFactorySolVaultPda();
    const tx = await this.factoryProgram.methods
      .initialize(
        new anchor.BN(feeBps.toString()),
        feeCollector,
        new anchor.BN(rewardsShareBps.toString()),
      )
      .accounts({
        factoryConfig: factoryConfigPda,
        factorySolVault: factorySolVaultPda,
        authority: this.requireWallet().publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .rpc();
    const txDetails = await this.connection.getTransaction(
      tx,
      FETCH_CONFIRMED_TX,
    );
    return { txHash: tx, blockTime: txDetails?.blockTime ?? undefined };
  }

  /**
   * Deploy mixer for (asset, amount). Asset = mint (use wSOL for SOL).
   * Ensures the factory's vault token account for this asset exists; creates it in the same tx if not.
   */
  async deployMixer(
    asset: string | PublicKey,
    amount: bigint,
  ): Promise<TransactionResult & { mixerAddress: string }> {
    const assetMint = typeof asset === "string" ? new PublicKey(asset) : asset;
    const [factoryConfigPda] = this.getFactoryConfigPda();
    const [mixerPoolPda] = this.getMixerPoolPda(assetMint, amount);
    const [mixerConfigPda] = this.getMixerConfigPda();
    const [mixerPda] = this.getMixerPda(assetMint, amount);
    const [merkleTreePda] = this.getMerkleTreePda(mixerPda);

    const vaultTokenAccount = getAssociatedTokenAddressSync(
      assetMint,
      factoryConfigPda,
      true,
    );
    const ensureVaultAtaIx = createAssociatedTokenAccountIdempotentInstruction(
      this.requireWallet().publicKey,
      vaultTokenAccount,
      factoryConfigPda,
      assetMint,
    );

    const tx = await this.factoryProgram.methods
      .deployMixer(new anchor.BN(amount.toString()), assetMint)
      .accounts({
        factoryConfig: factoryConfigPda,
        authority: this.requireWallet().publicKey,
        mixerPool: mixerPoolPda,
        mixerConfig: mixerConfigPda,
        mixer: mixerPda,
        merkleTree: merkleTreePda,
        mint: assetMint,
        mixerProgram: this.mixerProgram.programId,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .preInstructions([ensureVaultAtaIx])
      .rpc();
    const txDetails = await this.connection.getTransaction(
      tx,
      FETCH_CONFIRMED_TX,
    );
    return {
      txHash: tx,
      blockTime: txDetails?.blockTime ?? undefined,
      mixerAddress: mixerPda.toBase58(),
    };
  }

  async setFeeRate(feeRate: bigint): Promise<TransactionResult> {
    const [factoryConfigPda] = this.getFactoryConfigPda();
    const tx = await this.factoryProgram.methods
      .setFeeRate(new anchor.BN(feeRate.toString()))
      .accounts({
        factoryConfig: factoryConfigPda,
        authority: this.requireWallet().publicKey,
      } as any)
      .rpc();
    const txDetails = await this.connection.getTransaction(
      tx,
      FETCH_CONFIRMED_TX,
    );
    return { txHash: tx, blockTime: txDetails?.blockTime ?? undefined };
  }

  async updateNextSeasonDuration(period: bigint): Promise<TransactionResult> {
    const [factoryConfigPda] = this.getFactoryConfigPda();
    const tx = await this.factoryProgram.methods
      .updateNextSeasonDuration(new anchor.BN(period.toString()))
      .accounts({
        factoryConfig: factoryConfigPda,
        authority: this.requireWallet().publicKey,
        stakingConfig: this.getStakingConfigPda()[0],
        stakingProgram: this.stakingProgram.programId,
      } as any)
      .rpc();
    const txDetails = await this.connection.getTransaction(
      tx,
      FETCH_CONFIRMED_TX,
    );
    return { txHash: tx, blockTime: txDetails?.blockTime ?? undefined };
  }

  /** @deprecated Use updateNextSeasonDuration */
  async setStakingSeasonPeriod(period: bigint): Promise<TransactionResult> {
    return this.updateNextSeasonDuration(period);
  }

  async startNextSeason(nextSeasonId: bigint): Promise<TransactionResult> {
    const [factoryConfigPda] = this.getFactoryConfigPda();
    const [stakingConfigPda] = this.getStakingConfigPda();
    const stakingConfig =
      await this.stakingProgram.account.stakingConfig.fetch(stakingConfigPda);
    const currentSeasonId = BigInt(stakingConfig.currentStakeSeason.toString());
    const [currentSeasonPda] = this.getSeasonPda(currentSeasonId);
    const [seasonPda] = this.getSeasonPda(nextSeasonId);

    const tx = await this.factoryProgram.methods
      .startNextSeason(new anchor.BN(nextSeasonId.toString()))
      .accounts({
        factoryConfig: factoryConfigPda,
        authority: this.requireWallet().publicKey,
        stakingConfig: stakingConfigPda,
        currentSeason: currentSeasonPda,
        season: seasonPda,
        stakingProgram: this.stakingProgram.programId,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .rpc();
    const txDetails = await this.connection.getTransaction(
      tx,
      FETCH_CONFIRMED_TX,
    );
    return { txHash: tx, blockTime: txDetails?.blockTime ?? undefined };
  }

  /** @deprecated Use startNextSeason */
  async startStakeSeason(nextSeasonId: bigint): Promise<TransactionResult> {
    return this.startNextSeason(nextSeasonId);
  }

  async calculateDepositAmount(
    amount: bigint,
    partnerAddress?: string | PublicKey,
  ): Promise<bigint> {
    const partnerWallet = this.parseOptionalPartnerPubkey(
      partnerAddress ?? null,
    );
    const [factoryConfigPda] = this.getFactoryConfigPda();
    const config =
      await this.factoryProgram.account.factoryConfig.fetch(factoryConfigPda);
    const feeBps = BigInt(config.feeBps.toString());
    let total = amount + (amount * feeBps) / BigInt(10000);
    if (partnerWallet) {
      try {
        const partnerPda = PublicKey.findProgramAddressSync(
          [Buffer.from("partner"), partnerWallet.toBuffer()],
          this.factoryProgram.programId,
        )[0];
        const partner =
          await this.factoryProgram.account.partner.fetch(partnerPda);
        const extraBps = BigInt(partner.feeBps?.toString() ?? "0");
        total += (amount * extraBps) / BigInt(10000);
      } catch {
        /* no partner */
      }
    }
    return total;
  }

  async getFeeRate(): Promise<bigint> {
    const [factoryConfigPda] = this.getFactoryConfigPda();
    const config =
      await this.factoryProgram.account.factoryConfig.fetch(factoryConfigPda);
    return BigInt(config.feeBps.toString());
  }

  async getFactoryConfig(): Promise<{
    authority: PublicKey;
    feeBps: bigint;
    feeCollector: PublicKey;
    rewardsShareBps: bigint;
  }> {
    const [factoryConfigPda] = this.getFactoryConfigPda();
    const config =
      await this.factoryProgram.account.factoryConfig.fetch(factoryConfigPda);
    return {
      authority: new PublicKey(config.authority),
      feeBps: BigInt(config.feeBps.toString()),
      feeCollector: new PublicKey(config.feeCollector),
      rewardsShareBps: BigInt(config.rewardsShareBps.toString()),
    };
  }

  /**
   * Stake season totals for one asset (mint). Matches EVM {@link AintiVirusEVM#getStakeSeasonForAsset}.
   * If no `SeasonAsset` PDA exists yet for this (season, asset), staked/reward/weight totals are zero.
   */
  async getStakeSeasonForAsset(
    seasonId: bigint,
    assetAddress: string | PublicKey,
  ): Promise<{
    seasonId: bigint;
    start: bigint;
    end: bigint;
    duration: bigint;
    totalStaked: bigint;
    totalReward: bigint;
    totalWeight: bigint;
  }> {
    const [seasonPda] = this.getSeasonPda(seasonId);
    let season: Awaited<
      ReturnType<typeof this.stakingProgram.account.season.fetch>
    >;
    try {
      season = await this.stakingProgram.account.season.fetch(seasonPda);
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      throw new Error(
        `Stake season ${seasonId} not found. Original error: ${errorMsg}`,
      );
    }
    const s = season as {
      seasonId?: { toString(): string };
      startTimestamp?: { toString(): string };
      endTimestamp?: { toString(): string };
      duration?: { toString(): string };
    };
    const sid = BigInt(s.seasonId?.toString() ?? "0");
    const start = BigInt(s.startTimestamp?.toString() ?? "0");
    const end = BigInt(s.endTimestamp?.toString() ?? "0");
    const duration = BigInt(s.duration?.toString() ?? "0");

    const assetPk = this.toAssetPublicKey(assetAddress);
    const [seasonAssetPda] = this.getSeasonAssetPda(seasonPda, assetPk);
    let totalStaked = BigInt(0);
    let totalReward = BigInt(0);
    let totalWeight = BigInt(0);
    try {
      const sa =
        await this.stakingProgram.account.seasonAsset.fetch(seasonAssetPda);
      const row = sa as {
        totalStaked?: { toString(): string };
        totalReward?: { toString(): string };
        totalWeight?: { toString(): string };
      };
      totalStaked = BigInt(row.totalStaked?.toString() ?? "0");
      totalReward = BigInt(row.totalReward?.toString() ?? "0");
      totalWeight = BigInt(row.totalWeight?.toString() ?? "0");
    } catch {
      // No SeasonAsset account yet for this (season, mint).
    }

    return {
      seasonId: sid,
      start,
      end,
      duration,
      totalStaked,
      totalReward,
      totalWeight,
    };
  }

  /**
   * Get staker record for a specific asset.
   * Matches EVM method shape:
   * `getStakerRecordForAsset(address, assetAddress)`.
   */
  async getStakerRecordForAsset(
    address: string,
    assetAddress: string | PublicKey,
  ): Promise<{
    seasonId: bigint;
    staked: bigint;
    weight: bigint;
    claimedCount: bigint;
  }> {
    const asset = this.toAssetPublicKey(assetAddress);
    const stakerPubkey = new PublicKey(address);
    const [stakerRecordPda] = this.getStakerRecordPda(stakerPubkey, asset);
    try {
      const record =
        await this.stakingProgram.account.stakerRecord.fetch(stakerRecordPda);
      const r = record as {
        staked?: { toString(): string };
        weight?: { toString(): string };
        seasonId?: { toString(): string };
        claimedCount?: { toString(): string };
      };
      const recordSeasonId = BigInt(r.seasonId?.toString() ?? "0");
      return {
        seasonId: recordSeasonId,
        staked: BigInt(r.staked?.toString() ?? "0"),
        weight: BigInt(r.weight?.toString() ?? "0"),
        claimedCount: BigInt(r.claimedCount?.toString() ?? "0"),
      };
    } catch {
      // Missing record for this (user, mint) should behave like empty stake.
      return {
        seasonId: BigInt(0),
        staked: BigInt(0),
        weight: BigInt(0),
        claimedCount: BigInt(0),
      };
    }
  }

  async getStakingAddress(): Promise<PublicKey> {
    return this.stakingProgram.programId;
  }
}
