/**
 * Program IDL in camelCase format in order to be used in JS/TS.
 *
 * Note that this is only a type helper and is not the actual IDL. The original
 * IDL can be found at `target/idl/aintivirus_factory.json`.
 */
export type AintivirusFactory = {
  "address": "kVt5uNJU4WtC9CxzbkjMu2yXRp8XnRQmJhQJFhEM1xZ",
  "metadata": {
    "name": "aintivirusFactory",
    "version": "0.1.0",
    "spec": "0.1.0"
  },
  "docs": [
    "SOL is handled via wSOL: use asset = wSOL mint; receive SOL (lamports) or wSOL, send as wSOL (see utils::asset_transfer)."
  ],
  "instructions": [
    {
      "name": "addPartner",
      "docs": [
        "Register a white-label partner and set their extra fee (EVM: addPartner). Authority only."
      ],
      "discriminator": [
        180,
        111,
        45,
        157,
        241,
        187,
        234,
        88
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "partner",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  97,
                  114,
                  116,
                  110,
                  101,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "partnerWallet"
              }
            ]
          }
        },
        {
          "name": "partnerWallet"
        },
        {
          "name": "authority",
          "writable": true,
          "signer": true,
          "relations": [
            "factoryConfig"
          ]
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "extraFeeBps",
          "type": "u64"
        }
      ]
    },
    {
      "name": "calculateDepositAmount",
      "docs": [
        "Calculate the total deposit amount including protocol fee and optional partner fee (EVM: calculateDepositAmount)"
      ],
      "discriminator": [
        90,
        113,
        31,
        111,
        52,
        69,
        187,
        68
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "partner",
          "docs": [
            "Optional partner; when provided and registered, partner_fee is included in total."
          ],
          "optional": true
        }
      ],
      "args": [
        {
          "name": "amount",
          "type": "u64"
        }
      ],
      "returns": "u64"
    },
    {
      "name": "claim",
      "docs": [
        "Claim staking rewards for a completed season."
      ],
      "discriminator": [
        62,
        198,
        214,
        193,
        213,
        159,
        108,
        210
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "vaultTokenAccount",
          "docs": [
            "Factory's ATA for asset (SPL only)."
          ],
          "writable": true
        },
        {
          "name": "staker",
          "writable": true,
          "signer": true
        },
        {
          "name": "stakerTokenAccount",
          "docs": [
            "Staker's token account for asset."
          ],
          "writable": true
        },
        {
          "name": "stakingConfig"
        },
        {
          "name": "season"
        },
        {
          "name": "seasonAsset"
        },
        {
          "name": "stakerRecord",
          "writable": true
        },
        {
          "name": "seasonClaimed",
          "writable": true
        },
        {
          "name": "factorySolVault",
          "docs": [
            "When asset is wSOL: factory SOL vault PDA (0 data)."
          ],
          "writable": true,
          "optional": true
        },
        {
          "name": "stakingProgram",
          "address": "B2eBxcaiSyXF4TC7w33e7Kmwr5ZPkhF7KWmKQXACWUQC"
        },
        {
          "name": "tokenProgram",
          "address": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "asset",
          "type": "pubkey"
        },
        {
          "name": "seasonId",
          "type": "u64"
        }
      ]
    },
    {
      "name": "deployMixer",
      "docs": [
        "Deploy a new mixer instance. Pass amount and asset (mint). Use wSOL mint for SOL; receive/send via utils::asset_transfer."
      ],
      "discriminator": [
        17,
        36,
        4,
        123,
        3,
        17,
        229,
        153
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "authority",
          "writable": true,
          "signer": true,
          "relations": [
            "factoryConfig"
          ]
        },
        {
          "name": "mixerPool",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  109,
                  105,
                  120,
                  101,
                  114,
                  95,
                  112,
                  111,
                  111,
                  108
                ]
              },
              {
                "kind": "arg",
                "path": "amount"
              },
              {
                "kind": "arg",
                "path": "asset"
              }
            ]
          }
        },
        {
          "name": "mixerConfig",
          "docs": [
            "Mixer config PDA (mixer program): seeds = [b\"mixer_config\"]. Required for CPI."
          ]
        },
        {
          "name": "mixer",
          "writable": true
        },
        {
          "name": "merkleTree",
          "writable": true
        },
        {
          "name": "mint",
          "docs": [
            "SPL token mint used by the mixer"
          ]
        },
        {
          "name": "mixerProgram",
          "address": "7ohbm4D6VYaRzAXezwSdxUydBz7Q1wHwCTQfkhNK3rJu"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "amount",
          "type": "u64"
        },
        {
          "name": "asset",
          "type": "pubkey"
        }
      ]
    },
    {
      "name": "depositSol",
      "docs": [
        "Deposit SOL into a mixer pool – user sends SOL, factory stores lamports in SOL vault PDA."
      ],
      "discriminator": [
        108,
        81,
        78,
        117,
        125,
        155,
        56,
        200
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "vaultTokenAccount",
          "writable": true
        },
        {
          "name": "mixerConfig"
        },
        {
          "name": "mixer"
        },
        {
          "name": "mixerPool",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  109,
                  105,
                  120,
                  101,
                  114,
                  95,
                  112,
                  111,
                  111,
                  108
                ]
              },
              {
                "kind": "arg",
                "path": "amount"
              },
              {
                "kind": "arg",
                "path": "asset"
              }
            ]
          }
        },
        {
          "name": "merkleTree",
          "writable": true
        },
        {
          "name": "commitmentChecker",
          "writable": true
        },
        {
          "name": "user",
          "writable": true,
          "signer": true
        },
        {
          "name": "stakingConfig"
        },
        {
          "name": "season",
          "writable": true
        },
        {
          "name": "assetStakeState",
          "writable": true
        },
        {
          "name": "seasonAsset",
          "writable": true
        },
        {
          "name": "feeCollector",
          "writable": true
        },
        {
          "name": "partner",
          "optional": true
        },
        {
          "name": "partnerWallet",
          "docs": [
            "Partner wallet for SOL payouts; when `partner` is set must match that PDA's seeds."
          ],
          "optional": true
        },
        {
          "name": "factorySolVault",
          "docs": [
            "Factory SOL vault PDA (0 data)."
          ],
          "writable": true
        },
        {
          "name": "mixerProgram",
          "address": "7ohbm4D6VYaRzAXezwSdxUydBz7Q1wHwCTQfkhNK3rJu"
        },
        {
          "name": "stakingProgram",
          "address": "B2eBxcaiSyXF4TC7w33e7Kmwr5ZPkhF7KWmKQXACWUQC"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "amount",
          "type": "u64"
        },
        {
          "name": "commitment",
          "type": {
            "array": [
              "u8",
              32
            ]
          }
        },
        {
          "name": "asset",
          "type": "pubkey"
        }
      ]
    },
    {
      "name": "depositSpl",
      "docs": [
        "Deposit SPL tokens into a mixer pool – funds stay in factory token vaults, mixer manages only state (CPI)."
      ],
      "discriminator": [
        224,
        0,
        198,
        175,
        198,
        47,
        105,
        204
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "vaultTokenAccount",
          "writable": true
        },
        {
          "name": "mixerConfig"
        },
        {
          "name": "mixer"
        },
        {
          "name": "mixerPool",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  109,
                  105,
                  120,
                  101,
                  114,
                  95,
                  112,
                  111,
                  111,
                  108
                ]
              },
              {
                "kind": "arg",
                "path": "amount"
              },
              {
                "kind": "arg",
                "path": "asset"
              }
            ]
          }
        },
        {
          "name": "merkleTree",
          "writable": true
        },
        {
          "name": "commitmentChecker",
          "writable": true
        },
        {
          "name": "user",
          "writable": true,
          "signer": true
        },
        {
          "name": "userTokenAccount",
          "writable": true
        },
        {
          "name": "stakingConfig"
        },
        {
          "name": "season",
          "writable": true
        },
        {
          "name": "assetStakeState",
          "writable": true
        },
        {
          "name": "seasonAsset",
          "writable": true
        },
        {
          "name": "feeCollectorTokenAccount",
          "writable": true
        },
        {
          "name": "partner",
          "optional": true
        },
        {
          "name": "partnerWallet",
          "docs": [
            "When `partner` is set, must be the wallet used to derive that partner PDA (`[\"partner\", wallet]`)."
          ],
          "optional": true
        },
        {
          "name": "partnerTokenAccount",
          "writable": true,
          "optional": true
        },
        {
          "name": "mixerProgram",
          "address": "7ohbm4D6VYaRzAXezwSdxUydBz7Q1wHwCTQfkhNK3rJu"
        },
        {
          "name": "stakingProgram",
          "address": "B2eBxcaiSyXF4TC7w33e7Kmwr5ZPkhF7KWmKQXACWUQC"
        },
        {
          "name": "tokenProgram",
          "address": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "amount",
          "type": "u64"
        },
        {
          "name": "commitment",
          "type": {
            "array": [
              "u8",
              32
            ]
          }
        },
        {
          "name": "asset",
          "type": "pubkey"
        }
      ]
    },
    {
      "name": "getMixer",
      "docs": [
        "Get mixer config address for a specific amount and asset."
      ],
      "discriminator": [
        228,
        253,
        58,
        52,
        160,
        239,
        122,
        191
      ],
      "accounts": [
        {
          "name": "mixerPool",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  109,
                  105,
                  120,
                  101,
                  114,
                  95,
                  112,
                  111,
                  111,
                  108
                ]
              },
              {
                "kind": "arg",
                "path": "amount"
              },
              {
                "kind": "arg",
                "path": "asset"
              }
            ]
          }
        }
      ],
      "args": [
        {
          "name": "amount",
          "type": "u64"
        },
        {
          "name": "asset",
          "type": "pubkey"
        }
      ],
      "returns": "pubkey"
    },
    {
      "name": "initialize",
      "docs": [
        "Initialize the factory config (EVM: constructor feeBps, feeCollector, rewardsShareBps)"
      ],
      "discriminator": [
        175,
        175,
        109,
        31,
        13,
        152,
        155,
        237
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "factorySolVault",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  115,
                  111,
                  108,
                  95,
                  118,
                  97,
                  117,
                  108,
                  116
                ]
              }
            ]
          }
        },
        {
          "name": "authority",
          "writable": true,
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "feeBps",
          "type": "u64"
        },
        {
          "name": "feeCollector",
          "type": "pubkey"
        },
        {
          "name": "rewardsShareBps",
          "type": "u64"
        }
      ]
    },
    {
      "name": "orderGiftCard",
      "docs": [
        "Order gift card: consume one verified withdrawal, transfer to treasury, record payment."
      ],
      "discriminator": [
        103,
        98,
        76,
        10,
        247,
        105,
        94,
        192
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "vaultTokenAccount",
          "writable": true
        },
        {
          "name": "mixerPool",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  109,
                  105,
                  120,
                  101,
                  114,
                  95,
                  112,
                  111,
                  111,
                  108
                ]
              },
              {
                "kind": "account",
                "path": "verified_withdrawal.amount",
                "account": "verifiedWithdrawal"
              },
              {
                "kind": "account",
                "path": "verified_withdrawal.asset",
                "account": "verifiedWithdrawal"
              }
            ]
          }
        },
        {
          "name": "verifiedWithdrawal",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  118,
                  101,
                  114,
                  105,
                  102,
                  105,
                  101,
                  100,
                  95,
                  119,
                  105,
                  116,
                  104,
                  100,
                  114,
                  97,
                  119,
                  97,
                  108
                ]
              },
              {
                "kind": "account",
                "path": "verified_withdrawal.nullifier_hash",
                "account": "verifiedWithdrawal"
              }
            ]
          }
        },
        {
          "name": "payer",
          "writable": true,
          "signer": true
        },
        {
          "name": "paymentConfig",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  97,
                  121,
                  109,
                  101,
                  110,
                  116,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ],
            "program": {
              "kind": "const",
              "value": [
                121,
                78,
                107,
                255,
                39,
                1,
                160,
                192,
                144,
                67,
                243,
                18,
                244,
                178,
                155,
                157,
                174,
                48,
                173,
                237,
                208,
                54,
                77,
                42,
                3,
                247,
                43,
                135,
                240,
                140,
                60,
                212
              ]
            }
          }
        },
        {
          "name": "paymentTreasury",
          "writable": true
        },
        {
          "name": "paymentTreasuryTokenAccount",
          "writable": true
        },
        {
          "name": "paymentRecord",
          "writable": true
        },
        {
          "name": "factorySolVault",
          "docs": [
            "When asset is wSOL: factory SOL vault PDA (0 data)."
          ],
          "writable": true,
          "optional": true
        },
        {
          "name": "paymentProgram",
          "address": "9AXguqktj6N7tsrSDSbg9yyt71wj9s1G7r4euYEmSCts"
        },
        {
          "name": "tokenProgram",
          "address": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "orderId",
          "type": {
            "array": [
              "u8",
              32
            ]
          }
        }
      ]
    },
    {
      "name": "removePartner",
      "docs": [
        "Remove a partner (EVM: removePartner). Authority only. Pass the partner wallet address to remove."
      ],
      "discriminator": [
        205,
        64,
        184,
        235,
        182,
        107,
        63,
        15
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "partner",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  97,
                  114,
                  116,
                  110,
                  101,
                  114
                ]
              },
              {
                "kind": "arg",
                "path": "partnerWallet"
              }
            ]
          }
        },
        {
          "name": "authority",
          "writable": true,
          "signer": true,
          "relations": [
            "factoryConfig"
          ]
        }
      ],
      "args": [
        {
          "name": "partnerWallet",
          "type": "pubkey"
        }
      ]
    },
    {
      "name": "setFeeCollector",
      "docs": [
        "Set fee collector (admin). EVM: setFeeCollector"
      ],
      "discriminator": [
        143,
        46,
        10,
        113,
        121,
        157,
        245,
        166
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "authority",
          "signer": true,
          "relations": [
            "factoryConfig"
          ]
        }
      ],
      "args": [
        {
          "name": "feeCollector",
          "type": "pubkey"
        }
      ]
    },
    {
      "name": "setFeeRate",
      "docs": [
        "Set fee rate in basis points (admin). EVM: setFeeRate(feeBps)"
      ],
      "discriminator": [
        53,
        243,
        137,
        65,
        8,
        140,
        158,
        6
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "authority",
          "writable": true,
          "signer": true,
          "relations": [
            "factoryConfig"
          ]
        }
      ],
      "args": [
        {
          "name": "newFeeBps",
          "type": "u64"
        }
      ]
    },
    {
      "name": "setMixerGiftCardEnabled",
      "docs": [
        "Enable or disable gift card withdrawals for a specific mixer (admin function). Pass amount and asset."
      ],
      "discriminator": [
        237,
        88,
        207,
        87,
        249,
        6,
        196,
        216
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "mixerPool",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  109,
                  105,
                  120,
                  101,
                  114,
                  95,
                  112,
                  111,
                  111,
                  108
                ]
              },
              {
                "kind": "arg",
                "path": "amount"
              },
              {
                "kind": "arg",
                "path": "asset"
              }
            ]
          }
        },
        {
          "name": "authority",
          "signer": true,
          "relations": [
            "factoryConfig"
          ]
        }
      ],
      "args": [
        {
          "name": "amount",
          "type": "u64"
        },
        {
          "name": "asset",
          "type": "pubkey"
        },
        {
          "name": "enabled",
          "type": "bool"
        }
      ]
    },
    {
      "name": "setMyExtraFee",
      "docs": [
        "Partner sets their own extra fee (EVM: setMyExtraFee). Only the partner wallet can call."
      ],
      "discriminator": [
        96,
        141,
        47,
        31,
        255,
        90,
        237,
        106
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "partnerAccount",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  97,
                  114,
                  116,
                  110,
                  101,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "partner"
              }
            ]
          }
        },
        {
          "name": "partner",
          "docs": [
            "Partner wallet (must be signer; only they can update their fee)"
          ],
          "signer": true
        }
      ],
      "args": [
        {
          "name": "extraFeeBps",
          "type": "u64"
        }
      ]
    },
    {
      "name": "setPartnerExtraFee",
      "docs": [
        "Update a registered partner's extra fee (EVM: setPartnerExtraFee). Authority only."
      ],
      "discriminator": [
        87,
        156,
        201,
        3,
        149,
        186,
        250,
        134
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "partner",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  112,
                  97,
                  114,
                  116,
                  110,
                  101,
                  114
                ]
              },
              {
                "kind": "arg",
                "path": "partnerWallet"
              }
            ]
          }
        },
        {
          "name": "authority",
          "signer": true,
          "relations": [
            "factoryConfig"
          ]
        }
      ],
      "args": [
        {
          "name": "extraFeeBps",
          "type": "u64"
        },
        {
          "name": "partnerWallet",
          "type": "pubkey"
        }
      ]
    },
    {
      "name": "setRewardsShareBps",
      "docs": [
        "Set reward pool share in bps (admin). EVM: setRewardPoolShareBps"
      ],
      "discriminator": [
        145,
        240,
        127,
        2,
        10,
        248,
        205,
        232
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "authority",
          "signer": true,
          "relations": [
            "factoryConfig"
          ]
        }
      ],
      "args": [
        {
          "name": "rewardsShareBps",
          "type": "u64"
        }
      ]
    },
    {
      "name": "setupFacility",
      "docs": [
        "One-time setup: initialize mixer (global config) and staking."
      ],
      "discriminator": [
        144,
        98,
        104,
        218,
        46,
        65,
        228,
        197
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "authority",
          "writable": true,
          "signer": true,
          "relations": [
            "factoryConfig"
          ]
        },
        {
          "name": "mixerConfig",
          "docs": [
            "Mixer config PDA (mixer program): seeds = [b\"mixer_config\"]"
          ],
          "writable": true
        },
        {
          "name": "stakingConfig",
          "docs": [
            "Staking PDA (staking program): seeds = [b\"staking_config\"]"
          ],
          "writable": true
        },
        {
          "name": "paymentConfig",
          "docs": [
            "Payment config PDA (payment program): seeds = [b\"payment_config\"]"
          ],
          "writable": true
        },
        {
          "name": "season",
          "docs": [
            "Season PDA (staking program): seeds = [b\"season\", 1u64]"
          ],
          "writable": true
        },
        {
          "name": "mixerProgram",
          "address": "7ohbm4D6VYaRzAXezwSdxUydBz7Q1wHwCTQfkhNK3rJu"
        },
        {
          "name": "stakingProgram",
          "address": "B2eBxcaiSyXF4TC7w33e7Kmwr5ZPkhF7KWmKQXACWUQC"
        },
        {
          "name": "paymentProgram",
          "address": "9AXguqktj6N7tsrSDSbg9yyt71wj9s1G7r4euYEmSCts"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "stake",
      "docs": [
        "Stake tokens into the current staking season via the factory."
      ],
      "discriminator": [
        206,
        176,
        202,
        18,
        200,
        209,
        179,
        108
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "vaultTokenAccount",
          "docs": [
            "Factory's ATA for asset (SPL only)."
          ],
          "writable": true
        },
        {
          "name": "user",
          "writable": true,
          "signer": true
        },
        {
          "name": "userTokenAccount",
          "docs": [
            "User's token account for asset. When asset is wSOL, can be omitted and user sends SOL (lamports) instead."
          ],
          "writable": true,
          "optional": true
        },
        {
          "name": "stakingConfig"
        },
        {
          "name": "currentStakeSeason",
          "writable": true
        },
        {
          "name": "assetStakeState",
          "writable": true
        },
        {
          "name": "seasonAsset",
          "writable": true
        },
        {
          "name": "stakerRecord",
          "writable": true
        },
        {
          "name": "factorySolVault",
          "docs": [
            "When asset is wSOL: factory SOL vault PDA (0 data)."
          ],
          "writable": true,
          "optional": true
        },
        {
          "name": "stakingProgram",
          "address": "B2eBxcaiSyXF4TC7w33e7Kmwr5ZPkhF7KWmKQXACWUQC"
        },
        {
          "name": "tokenProgram",
          "address": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "asset",
          "type": "pubkey"
        },
        {
          "name": "amount",
          "type": "u64"
        }
      ]
    },
    {
      "name": "startNextSeason",
      "docs": [
        "Start the next stake season (admin function)"
      ],
      "discriminator": [
        218,
        108,
        116,
        118,
        107,
        23,
        86,
        59
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "authority",
          "writable": true,
          "signer": true,
          "relations": [
            "factoryConfig"
          ]
        },
        {
          "name": "stakingConfig",
          "writable": true
        },
        {
          "name": "currentSeason"
        },
        {
          "name": "season",
          "writable": true
        },
        {
          "name": "stakingProgram",
          "address": "B2eBxcaiSyXF4TC7w33e7Kmwr5ZPkhF7KWmKQXACWUQC"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "nextSeasonId",
          "type": "u64"
        }
      ]
    },
    {
      "name": "transferAuthority",
      "docs": [
        "Transfer authority in a single step. Only the current authority may call."
      ],
      "discriminator": [
        48,
        169,
        76,
        72,
        229,
        180,
        55,
        161
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "authority",
          "signer": true,
          "relations": [
            "factoryConfig"
          ]
        }
      ],
      "args": [
        {
          "name": "newAuthority",
          "type": "pubkey"
        }
      ]
    },
    {
      "name": "unstake",
      "docs": [
        "Unstake after all completed seasons have been claimed."
      ],
      "discriminator": [
        90,
        95,
        107,
        42,
        205,
        124,
        50,
        225
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "vaultTokenAccount",
          "docs": [
            "Factory's ATA for asset (SPL only)."
          ],
          "writable": true
        },
        {
          "name": "staker",
          "docs": [
            "Recipient of the unstaked amount (staker)."
          ],
          "writable": true,
          "signer": true
        },
        {
          "name": "stakerTokenAccount",
          "docs": [
            "Staker's token account for asset."
          ],
          "writable": true
        },
        {
          "name": "stakingConfig"
        },
        {
          "name": "currentSeason",
          "writable": true
        },
        {
          "name": "assetStakeState",
          "writable": true
        },
        {
          "name": "currentSeasonAsset",
          "writable": true
        },
        {
          "name": "stakerRecord",
          "writable": true
        },
        {
          "name": "stakedSeason",
          "writable": true
        },
        {
          "name": "factorySolVault",
          "docs": [
            "When asset is wSOL: factory SOL vault PDA (0 data)."
          ],
          "writable": true,
          "optional": true
        },
        {
          "name": "stakingProgram",
          "address": "B2eBxcaiSyXF4TC7w33e7Kmwr5ZPkhF7KWmKQXACWUQC"
        },
        {
          "name": "tokenProgram",
          "address": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "asset",
          "type": "pubkey"
        }
      ]
    },
    {
      "name": "updateNextSeasonDuration",
      "docs": [
        "Update next season duration (admin function)"
      ],
      "discriminator": [
        68,
        32,
        196,
        228,
        5,
        8,
        125,
        101
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "authority",
          "writable": true,
          "signer": true,
          "relations": [
            "factoryConfig"
          ]
        },
        {
          "name": "stakingConfig",
          "writable": true
        },
        {
          "name": "stakingProgram",
          "address": "B2eBxcaiSyXF4TC7w33e7Kmwr5ZPkhF7KWmKQXACWUQC"
        }
      ],
      "args": [
        {
          "name": "period",
          "type": "u64"
        }
      ]
    },
    {
      "name": "verifyWithdrawal",
      "docs": [
        "Verify withdrawal: validate the ZK proof and record a verified-withdrawal account (no transfer)."
      ],
      "discriminator": [
        248,
        201,
        15,
        35,
        222,
        19,
        218,
        190
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "vaultTokenAccount",
          "writable": true
        },
        {
          "name": "mixerConfig"
        },
        {
          "name": "mixer"
        },
        {
          "name": "mixerPool",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  109,
                  105,
                  120,
                  101,
                  114,
                  95,
                  112,
                  111,
                  111,
                  108
                ]
              },
              {
                "kind": "arg",
                "path": "amount"
              },
              {
                "kind": "arg",
                "path": "asset"
              }
            ]
          }
        },
        {
          "name": "merkleTree",
          "writable": true
        },
        {
          "name": "nullifierHashChecker",
          "writable": true
        },
        {
          "name": "recipient",
          "writable": true
        },
        {
          "name": "payer",
          "writable": true,
          "signer": true
        },
        {
          "name": "verifiedWithdrawal",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  118,
                  101,
                  114,
                  105,
                  102,
                  105,
                  101,
                  100,
                  95,
                  119,
                  105,
                  116,
                  104,
                  100,
                  114,
                  97,
                  119,
                  97,
                  108
                ]
              },
              {
                "kind": "arg",
                "path": "nullifierHash"
              }
            ]
          }
        },
        {
          "name": "mixerProgram",
          "address": "7ohbm4D6VYaRzAXezwSdxUydBz7Q1wHwCTQfkhNK3rJu"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "amount",
          "type": "u64"
        },
        {
          "name": "instructionData",
          "type": "bytes"
        },
        {
          "name": "nullifierHash",
          "type": {
            "array": [
              "u8",
              32
            ]
          }
        },
        {
          "name": "asset",
          "type": "pubkey"
        }
      ]
    },
    {
      "name": "withdraw",
      "docs": [
        "Withdraw from a mixer pool – factory sends funds, mixer validates state (CPI). Pass amount and asset."
      ],
      "discriminator": [
        183,
        18,
        70,
        156,
        148,
        109,
        161,
        34
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "vaultTokenAccount",
          "docs": [
            "Factory's ATA for asset (SPL only)."
          ],
          "writable": true
        },
        {
          "name": "mixerConfig"
        },
        {
          "name": "mixer"
        },
        {
          "name": "merkleTree",
          "writable": true
        },
        {
          "name": "nullifierHashChecker",
          "writable": true
        },
        {
          "name": "recipient",
          "writable": true
        },
        {
          "name": "payer",
          "docs": [
            "Payer for nullifier hash creation"
          ],
          "writable": true,
          "signer": true
        },
        {
          "name": "recipientTokenAccount",
          "docs": [
            "Recipient's token account"
          ],
          "writable": true
        },
        {
          "name": "factorySolVault",
          "docs": [
            "When asset is wSOL: factory SOL vault PDA (0 data)."
          ],
          "writable": true,
          "optional": true
        },
        {
          "name": "relayer",
          "docs": [
            "Optional relayer to receive fee when proof specifies fee > 0."
          ],
          "writable": true,
          "optional": true
        },
        {
          "name": "relayerTokenAccount",
          "docs": [
            "Optional relayer token account (for SPL); required when fee > 0 and asset is not native SOL."
          ],
          "writable": true,
          "optional": true
        },
        {
          "name": "mixerProgram",
          "address": "7ohbm4D6VYaRzAXezwSdxUydBz7Q1wHwCTQfkhNK3rJu"
        },
        {
          "name": "tokenProgram",
          "address": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "amount",
          "type": "u64"
        },
        {
          "name": "instructionData",
          "type": "bytes"
        },
        {
          "name": "nullifierHash",
          "type": {
            "array": [
              "u8",
              32
            ]
          }
        },
        {
          "name": "asset",
          "type": "pubkey"
        }
      ]
    },
    {
      "name": "withdrawVerifiedOrder",
      "docs": [
        "Withdraw verified order: send funds to the recipient (direct withdrawal; consumes verified withdrawal)."
      ],
      "discriminator": [
        38,
        212,
        177,
        215,
        60,
        7,
        89,
        4
      ],
      "accounts": [
        {
          "name": "factoryConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  102,
                  97,
                  99,
                  116,
                  111,
                  114,
                  121,
                  95,
                  99,
                  111,
                  110,
                  102,
                  105,
                  103
                ]
              }
            ]
          }
        },
        {
          "name": "vaultTokenAccount",
          "writable": true
        },
        {
          "name": "mixerPool",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  109,
                  105,
                  120,
                  101,
                  114,
                  95,
                  112,
                  111,
                  111,
                  108
                ]
              },
              {
                "kind": "account",
                "path": "verified_withdrawal.amount",
                "account": "verifiedWithdrawal"
              },
              {
                "kind": "account",
                "path": "verified_withdrawal.asset",
                "account": "verifiedWithdrawal"
              }
            ]
          }
        },
        {
          "name": "verifiedWithdrawal",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  118,
                  101,
                  114,
                  105,
                  102,
                  105,
                  101,
                  100,
                  95,
                  119,
                  105,
                  116,
                  104,
                  100,
                  114,
                  97,
                  119,
                  97,
                  108
                ]
              },
              {
                "kind": "account",
                "path": "verified_withdrawal.nullifier_hash",
                "account": "verifiedWithdrawal"
              }
            ]
          }
        },
        {
          "name": "recipient",
          "docs": [
            "Recipient of the withdrawal (must match verified_withdrawal.recipient)."
          ]
        },
        {
          "name": "recipientTokenAccount",
          "writable": true
        },
        {
          "name": "payer",
          "writable": true,
          "signer": true
        },
        {
          "name": "factorySolVault",
          "docs": [
            "When asset is wSOL: factory SOL vault PDA (0 data)."
          ],
          "writable": true,
          "optional": true
        },
        {
          "name": "tokenProgram",
          "address": "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    }
  ],
  "accounts": [
    {
      "name": "factoryConfig",
      "discriminator": [
        29,
        197,
        255,
        232,
        22,
        128,
        67,
        26
      ]
    },
    {
      "name": "mixerPool",
      "discriminator": [
        125,
        154,
        206,
        245,
        90,
        148,
        241,
        66
      ]
    },
    {
      "name": "partner",
      "discriminator": [
        122,
        43,
        246,
        239,
        141,
        56,
        243,
        182
      ]
    },
    {
      "name": "paymentConfig",
      "discriminator": [
        252,
        166,
        185,
        239,
        186,
        79,
        212,
        152
      ]
    },
    {
      "name": "verifiedWithdrawal",
      "discriminator": [
        7,
        206,
        186,
        145,
        190,
        240,
        48,
        60
      ]
    }
  ],
  "events": [
    {
      "name": "claimed",
      "discriminator": [
        217,
        192,
        123,
        72,
        108,
        150,
        248,
        33
      ]
    },
    {
      "name": "deposited",
      "discriminator": [
        111,
        141,
        26,
        45,
        161,
        35,
        100,
        57
      ]
    },
    {
      "name": "facilitySetup",
      "discriminator": [
        241,
        122,
        215,
        190,
        181,
        168,
        33,
        165
      ]
    },
    {
      "name": "factoryConfigInitialized",
      "discriminator": [
        21,
        10,
        146,
        67,
        133,
        113,
        169,
        63
      ]
    },
    {
      "name": "feeCollectorUpdated",
      "discriminator": [
        13,
        42,
        159,
        224,
        200,
        161,
        65,
        247
      ]
    },
    {
      "name": "feeRateUpdated",
      "discriminator": [
        90,
        28,
        42,
        224,
        39,
        78,
        81,
        27
      ]
    },
    {
      "name": "mixerDeployed",
      "discriminator": [
        40,
        71,
        99,
        4,
        215,
        49,
        178,
        83
      ]
    },
    {
      "name": "mixerGiftCardEnabledUpdated",
      "discriminator": [
        37,
        181,
        179,
        253,
        181,
        85,
        151,
        251
      ]
    },
    {
      "name": "myExtraFeeUpdated",
      "discriminator": [
        82,
        141,
        193,
        0,
        89,
        252,
        141,
        55
      ]
    },
    {
      "name": "nextSeasonDurationUpdated",
      "discriminator": [
        3,
        30,
        179,
        16,
        178,
        78,
        15,
        62
      ]
    },
    {
      "name": "partnerAdded",
      "discriminator": [
        118,
        219,
        220,
        117,
        186,
        162,
        106,
        164
      ]
    },
    {
      "name": "partnerExtraFeeUpdated",
      "discriminator": [
        190,
        16,
        124,
        233,
        189,
        232,
        150,
        187
      ]
    },
    {
      "name": "partnerRemoved",
      "discriminator": [
        178,
        6,
        204,
        239,
        88,
        105,
        43,
        91
      ]
    },
    {
      "name": "staked",
      "discriminator": [
        11,
        146,
        45,
        205,
        230,
        58,
        213,
        240
      ]
    },
    {
      "name": "unstaked",
      "discriminator": [
        27,
        179,
        156,
        215,
        47,
        71,
        195,
        7
      ]
    },
    {
      "name": "withdrawalVerified",
      "discriminator": [
        29,
        237,
        163,
        138,
        212,
        4,
        176,
        104
      ]
    },
    {
      "name": "withdrawn",
      "discriminator": [
        20,
        89,
        223,
        198,
        194,
        124,
        219,
        13
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "mixerAlreadyExists",
      "msg": "A mixer already exists for this mode and amount"
    },
    {
      "code": 6001,
      "name": "insufficientTokenBalance",
      "msg": "Insufficient token balance"
    },
    {
      "code": 6002,
      "name": "invalidAmount",
      "msg": "Amount must be greater than 0"
    },
    {
      "code": 6003,
      "name": "feeRateTooHigh",
      "msg": "Fee rate exceeds the 5% maximum"
    },
    {
      "code": 6004,
      "name": "invalidCollector",
      "msg": "Fee collector cannot be the default pubkey"
    },
    {
      "code": 6005,
      "name": "unauthorized",
      "msg": "Only the factory authority may call this instruction"
    },
    {
      "code": 6006,
      "name": "sameValue",
      "msg": "New value must differ from the current value"
    },
    {
      "code": 6007,
      "name": "invalidSeasonId",
      "msg": "Invalid season id"
    },
    {
      "code": 6008,
      "name": "invalidRecipient",
      "msg": "Provided recipient does not match the recipient in the proof"
    },
    {
      "code": 6009,
      "name": "invalidVaultAccount",
      "msg": "Provided vault account does not match the factory configuration"
    },
    {
      "code": 6010,
      "name": "invalidTokenMint",
      "msg": "Provided token mint does not match the factory asset"
    },
    {
      "code": 6011,
      "name": "arithmeticError",
      "msg": "Arithmetic overflow or underflow"
    },
    {
      "code": 6012,
      "name": "invalidOwnerAccount",
      "msg": "Provided account owner does not match the expected owner"
    },
    {
      "code": 6013,
      "name": "invalidPaymentContract",
      "msg": "Provided payment contract does not match the configured payment contract"
    },
    {
      "code": 6014,
      "name": "giftCardWithdrawalsDisabled",
      "msg": "Gift card withdrawals are disabled for this mixer"
    },
    {
      "code": 6015,
      "name": "rewardPoolShareExceedsMax",
      "msg": "Reward pool share exceeds 100%"
    },
    {
      "code": 6016,
      "name": "unregisteredPartner",
      "msg": "Partner is not registered"
    },
    {
      "code": 6017,
      "name": "invalidVerifiedWithdrawal",
      "msg": "Verified withdrawal account does not match expected data"
    },
    {
      "code": 6018,
      "name": "invalidSolVault",
      "msg": "Invalid factory SOL vault PDA"
    },
    {
      "code": 6019,
      "name": "invalidVaultOwner",
      "msg": "Invalid factory vault owner"
    },
    {
      "code": 6020,
      "name": "invalidRelayer",
      "msg": "Only the relayer specified in the proof may execute this withdrawal"
    },
    {
      "code": 6021,
      "name": "feeMismatch",
      "msg": "Fee and relayer must be consistent (zero relayer implies zero fee)"
    },
    {
      "code": 6022,
      "name": "feeExceedsAmount",
      "msg": "Relayer fee exceeds withdrawal amount"
    },
    {
      "code": 6023,
      "name": "giftCardMustHaveZeroFeeAndRelayer",
      "msg": "Gift card withdrawal must have zero fee and no relayer"
    },
    {
      "code": 6024,
      "name": "invalidAuthority",
      "msg": "Invalid authority for this operation"
    },
    {
      "code": 6025,
      "name": "insufficientLamports",
      "msg": "Insufficient SOL lamports for deposit and fees"
    },
    {
      "code": 6026,
      "name": "mixerPoolMixerMismatch",
      "msg": "Mixer pool entry does not reference the provided mixer account"
    }
  ],
  "types": [
    {
      "name": "claimed",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "staker",
            "type": "pubkey"
          },
          {
            "name": "asset",
            "type": "pubkey"
          },
          {
            "name": "seasonId",
            "type": "u64"
          },
          {
            "name": "rewardAmount",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "deposited",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "user",
            "type": "pubkey"
          },
          {
            "name": "asset",
            "type": "pubkey"
          },
          {
            "name": "amount",
            "type": "u64"
          },
          {
            "name": "fee",
            "type": "u64"
          },
          {
            "name": "partnerFee",
            "type": "u64"
          },
          {
            "name": "commitment",
            "type": {
              "array": [
                "u8",
                32
              ]
            }
          },
          {
            "name": "partner",
            "type": "pubkey"
          },
          {
            "name": "mixer",
            "type": "pubkey"
          }
        ]
      }
    },
    {
      "name": "facilitySetup",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "mixerConfig",
            "type": "pubkey"
          },
          {
            "name": "stakingConfig",
            "type": "pubkey"
          },
          {
            "name": "paymentConfig",
            "type": "pubkey"
          }
        ]
      }
    },
    {
      "name": "factoryConfig",
      "docs": [
        "Global factory config",
        "Supports multiple SPL tokens; vault per mint = factory's ATA for that mint. Token is \"registered\" when a mixer is deployed for it."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "feeBps",
            "docs": [
              "Fee rate in basis points (e.g., 25 = 0.25%)."
            ],
            "type": "u64"
          },
          {
            "name": "feeCollector",
            "docs": [
              "Receives (100% - rewards_share_bps) of deposit fees."
            ],
            "type": "pubkey"
          },
          {
            "name": "rewardsShareBps",
            "docs": [
              "Share of deposit fees to reward pool in bps (e.g. 5000 = 50%)."
            ],
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "factoryConfigInitialized",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "feeBps",
            "type": "u64"
          },
          {
            "name": "feeCollector",
            "type": "pubkey"
          },
          {
            "name": "rewardsShareBps",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "feeCollectorUpdated",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "oldFeeCollector",
            "type": "pubkey"
          },
          {
            "name": "newFeeCollector",
            "type": "pubkey"
          }
        ]
      }
    },
    {
      "name": "feeRateUpdated",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "oldFeeBps",
            "type": "u64"
          },
          {
            "name": "newFeeBps",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "mixerDeployed",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "amount",
            "type": "u64"
          },
          {
            "name": "asset",
            "type": "pubkey"
          },
          {
            "name": "mixerPool",
            "type": "pubkey"
          },
          {
            "name": "mixer",
            "type": "pubkey"
          },
          {
            "name": "merkleTree",
            "type": "pubkey"
          },
          {
            "name": "authority",
            "type": "pubkey"
          }
        ]
      }
    },
    {
      "name": "mixerGiftCardEnabledUpdated",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "mixerPool",
            "type": "pubkey"
          },
          {
            "name": "enabled",
            "type": "bool"
          }
        ]
      }
    },
    {
      "name": "mixerPool",
      "docs": [
        "Mixer pool describing a fixed (amount, asset) route, aligned with mixer program (asset + amount). Use wSOL mint for SOL; receive/send via utils::asset_transfer."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "amount",
            "type": "u64"
          },
          {
            "name": "asset",
            "type": "pubkey"
          },
          {
            "name": "mixer",
            "type": "pubkey"
          },
          {
            "name": "giftCardEnabled",
            "type": "bool"
          }
        ]
      }
    },
    {
      "name": "myExtraFeeUpdated",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "partner",
            "type": "pubkey"
          },
          {
            "name": "oldFeeBps",
            "type": "u64"
          },
          {
            "name": "newFeeBps",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "nextSeasonDurationUpdated",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "period",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "partner",
      "docs": [
        "Per-partner config for white-label fee."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "feeBps",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "partnerAdded",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "partnerWallet",
            "type": "pubkey"
          },
          {
            "name": "extraFeeBps",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "partnerExtraFeeUpdated",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "partnerWallet",
            "type": "pubkey"
          },
          {
            "name": "oldFeeBps",
            "type": "u64"
          },
          {
            "name": "newFeeBps",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "partnerRemoved",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "partnerWallet",
            "type": "pubkey"
          }
        ]
      }
    },
    {
      "name": "paymentConfig",
      "docs": [
        "Payment program config (single instance). Mirrors EVM AintiVirusPayment treasury."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "treasury",
            "docs": [
              "Treasury that receives SOL/token payments"
            ],
            "type": "pubkey"
          },
          {
            "name": "authority",
            "docs": [
              "Admin authority for update_treasury, set_allowed_payments, etc."
            ],
            "type": "pubkey"
          },
          {
            "name": "factory",
            "docs": [
              "Factory PDA allowed to call record_payment_received (CPI). Set at initialize."
            ],
            "type": "pubkey"
          },
          {
            "name": "allowedMints",
            "docs": [
              "Up to MAX_ALLOWED_MINTS SPL token mints accepted for payment (SOL always accepted)"
            ],
            "type": {
              "array": [
                "pubkey",
                50
              ]
            }
          },
          {
            "name": "allowedMintsLen",
            "docs": [
              "Number of valid entries in allowed_mints (0..=MAX_ALLOWED_MINTS)"
            ],
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "staked",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "staker",
            "type": "pubkey"
          },
          {
            "name": "asset",
            "type": "pubkey"
          },
          {
            "name": "amount",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "unstaked",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "staker",
            "type": "pubkey"
          },
          {
            "name": "asset",
            "type": "pubkey"
          },
          {
            "name": "amount",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "verifiedWithdrawal",
      "docs": [
        "A withdrawal that passed ZK verification and is pending gift card order.",
        "Created by verify_withdrawal; consumed (closed) by order_gift_card."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "recipient",
            "type": "pubkey"
          },
          {
            "name": "nullifierHash",
            "type": {
              "array": [
                "u8",
                32
              ]
            }
          },
          {
            "name": "amount",
            "type": "u64"
          },
          {
            "name": "asset",
            "type": "pubkey"
          },
          {
            "name": "signer",
            "type": "pubkey"
          }
        ]
      }
    },
    {
      "name": "withdrawalVerified",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "recipient",
            "type": "pubkey"
          },
          {
            "name": "nullifierHash",
            "type": {
              "array": [
                "u8",
                32
              ]
            }
          },
          {
            "name": "amount",
            "type": "u64"
          },
          {
            "name": "asset",
            "type": "pubkey"
          },
          {
            "name": "mixerPool",
            "type": "pubkey"
          }
        ]
      }
    },
    {
      "name": "withdrawn",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "asset",
            "type": "pubkey"
          },
          {
            "name": "amount",
            "type": "u64"
          },
          {
            "name": "recipient",
            "type": "pubkey"
          },
          {
            "name": "nullifierHash",
            "type": {
              "array": [
                "u8",
                32
              ]
            }
          },
          {
            "name": "mixer",
            "type": "pubkey"
          },
          {
            "name": "fee",
            "type": "u64"
          },
          {
            "name": "relayer",
            "type": "pubkey"
          }
        ]
      }
    }
  ]
};
