/**
 * Program IDL in camelCase format in order to be used in JS/TS.
 *
 * Note that this is only a type helper and is not the actual IDL. The original
 * IDL can be found at `target/idl/aintivirus_mixer.json`.
 */
export type AintivirusMixer = {
  "address": "AnGAZYhnMR9y4Nw6n3X4NAsGEEzNa1uik3WeVAg4r8bw",
  "metadata": {
    "name": "aintivirusMixer",
    "version": "0.1.0",
    "spec": "0.1.0",
    "description": "Created with Anchor"
  },
  "instructions": [
    {
      "name": "deployMerkleTree",
      "docs": [
        "Deploy the merkle tree for a mixer instance"
      ],
      "discriminator": [
        75,
        132,
        98,
        201,
        31,
        54,
        203,
        181
      ],
      "accounts": [
        {
          "name": "mixerConfig",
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
          "name": "factory",
          "writable": true,
          "signer": true,
          "relations": [
            "mixerConfig"
          ]
        },
        {
          "name": "merkleTree",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  109,
                  101,
                  114,
                  107,
                  108,
                  101,
                  95,
                  116,
                  114,
                  101,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "mixer"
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
          "name": "mixer",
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
                  114
                ]
              },
              {
                "kind": "arg",
                "path": "asset"
              },
              {
                "kind": "arg",
                "path": "amount"
              }
            ]
          }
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
        },
        {
          "name": "levels",
          "type": "u8"
        }
      ]
    },
    {
      "name": "deployMixer",
      "docs": [
        "Deploy a new mixer instance (asset + amount)."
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
          "name": "mixerConfig",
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
          "name": "mixer",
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
                  114
                ]
              },
              {
                "kind": "arg",
                "path": "asset"
              },
              {
                "kind": "arg",
                "path": "amount"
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
          "name": "factory",
          "signer": true,
          "relations": [
            "mixerConfig"
          ]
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
      "name": "depositState",
      "docs": [
        "State-only deposit function (called by factory/vault)",
        "Only manages merkle tree state, no fund transfers"
      ],
      "discriminator": [
        216,
        87,
        194,
        14,
        24,
        111,
        64,
        12
      ],
      "accounts": [
        {
          "name": "mixerConfig",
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
          "name": "mixer",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  109,
                  105,
                  120,
                  101,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "mixer.asset",
                "account": "mixer"
              },
              {
                "kind": "account",
                "path": "mixer.amount",
                "account": "mixer"
              }
            ]
          }
        },
        {
          "name": "factory",
          "writable": true,
          "signer": true,
          "relations": [
            "mixerConfig"
          ]
        },
        {
          "name": "payer",
          "writable": true,
          "signer": true
        },
        {
          "name": "commitmentChecker",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  99,
                  111,
                  109,
                  109,
                  105,
                  116,
                  109,
                  101,
                  110,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "mixer"
              },
              {
                "kind": "arg",
                "path": "commitment"
              }
            ]
          }
        },
        {
          "name": "merkleTree",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  109,
                  101,
                  114,
                  107,
                  108,
                  101,
                  95,
                  116,
                  114,
                  101,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "mixer"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "commitment",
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
      "name": "initialize",
      "docs": [
        "Initialize the global mixer config (factory). Called once to set the factory that can operate the mixer."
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
          "name": "mixerConfig",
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
          "name": "payer",
          "writable": true,
          "signer": true
        },
        {
          "name": "factory",
          "signer": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "validateWithdraw",
      "docs": [
        "State-only withdraw validation function (called by factory/vault)",
        "Validates proof and returns recipient, fee, and relayer from proof public inputs; no fund transfers.",
        "`amount` and `asset` are passed from the factory and must match the mixer account."
      ],
      "discriminator": [
        173,
        112,
        85,
        194,
        234,
        32,
        99,
        53
      ],
      "accounts": [
        {
          "name": "mixerConfig",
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
          "name": "mixer",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  109,
                  105,
                  120,
                  101,
                  114
                ]
              },
              {
                "kind": "account",
                "path": "mixer.asset",
                "account": "mixer"
              },
              {
                "kind": "account",
                "path": "mixer.amount",
                "account": "mixer"
              }
            ]
          }
        },
        {
          "name": "factory",
          "writable": true,
          "signer": true,
          "relations": [
            "mixerConfig"
          ]
        },
        {
          "name": "payer",
          "writable": true,
          "signer": true
        },
        {
          "name": "recipient"
        },
        {
          "name": "nullifierHashChecker",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  110,
                  117,
                  108,
                  108,
                  105,
                  102,
                  105,
                  101,
                  114,
                  95,
                  104,
                  97,
                  115,
                  104
                ]
              },
              {
                "kind": "account",
                "path": "mixer"
              },
              {
                "kind": "arg",
                "path": "nullifierHashPrecomputed"
              }
            ]
          }
        },
        {
          "name": "merkleTree",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  109,
                  101,
                  114,
                  107,
                  108,
                  101,
                  95,
                  116,
                  114,
                  101,
                  101
                ]
              },
              {
                "kind": "account",
                "path": "mixer"
              }
            ]
          }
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
        },
        {
          "name": "instructionData",
          "type": "bytes"
        },
        {
          "name": "nullifierHashPrecomputed",
          "type": {
            "array": [
              "u8",
              32
            ]
          }
        }
      ],
      "returns": {
        "defined": {
          "name": "validateWithdrawResult"
        }
      }
    }
  ],
  "accounts": [
    {
      "name": "commitmentAndNullifierHashExist",
      "discriminator": [
        41,
        117,
        172,
        132,
        137,
        159,
        136,
        150
      ]
    },
    {
      "name": "merkleTreeWithHistory",
      "discriminator": [
        116,
        166,
        248,
        38,
        103,
        144,
        29,
        71
      ]
    },
    {
      "name": "mixer",
      "discriminator": [
        217,
        105,
        3,
        122,
        182,
        137,
        99,
        156
      ]
    },
    {
      "name": "mixerConfig",
      "discriminator": [
        249,
        68,
        151,
        145,
        180,
        148,
        212,
        172
      ]
    }
  ],
  "events": [
    {
      "name": "depositStateEvent",
      "discriminator": [
        15,
        64,
        214,
        140,
        226,
        183,
        83,
        147
      ]
    },
    {
      "name": "merkleTreeDeployed",
      "discriminator": [
        197,
        158,
        177,
        36,
        120,
        49,
        40,
        170
      ]
    },
    {
      "name": "mixerConfigInitialized",
      "discriminator": [
        214,
        53,
        50,
        69,
        232,
        54,
        204,
        134
      ]
    },
    {
      "name": "mixerInitialized",
      "discriminator": [
        83,
        255,
        88,
        228,
        66,
        106,
        13,
        238
      ]
    },
    {
      "name": "withdrawValidated",
      "discriminator": [
        33,
        230,
        109,
        164,
        12,
        138,
        145,
        81
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "onlyFactoryCanCall",
      "msg": "Only factory can call this function"
    },
    {
      "code": 6001,
      "name": "verificationFailed",
      "msg": "Proof verification failed"
    },
    {
      "code": 6002,
      "name": "invalidProof",
      "msg": "Invalid proof"
    },
    {
      "code": 6003,
      "name": "failedToParsePublicInputs",
      "msg": "Failed to parse public inputs"
    },
    {
      "code": 6004,
      "name": "invalidLevels",
      "msg": "Levels should be greater than 0 and less than 32"
    },
    {
      "code": 6005,
      "name": "treeFull",
      "msg": "Merkle tree is full. No more leaves can be added"
    },
    {
      "code": 6006,
      "name": "rootNotFound",
      "msg": "Root not found"
    },
    {
      "code": 6007,
      "name": "nullifierHashNotMatched",
      "msg": "Nullifier hash not matched"
    },
    {
      "code": 6008,
      "name": "nullifierAlreadyUsed",
      "msg": "Nullifier already used"
    },
    {
      "code": 6009,
      "name": "invalidMixerAmount",
      "msg": "Mixer amount must be greater than 0"
    },
    {
      "code": 6010,
      "name": "mixerMismatch",
      "msg": "Mixer does not match merkle tree's mixer"
    },
    {
      "code": 6011,
      "name": "commitmentAlreadySubmitted",
      "msg": "Commitment already submitted"
    },
    {
      "code": 6012,
      "name": "invalidMixerParams",
      "msg": "Mixer asset/amount mismatch"
    },
    {
      "code": 6013,
      "name": "inputOutOfField",
      "msg": "Merkle hash input is not in BN254 scalar field"
    },
    {
      "code": 6014,
      "name": "invalidFeeFieldEncoding",
      "msg": "Fee public input must be zero-padded: upper 24 bytes must be zero"
    }
  ],
  "types": [
    {
      "name": "commitmentAndNullifierHashExist",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "exist",
            "type": "bool"
          }
        ]
      }
    },
    {
      "name": "depositStateEvent",
      "type": {
        "kind": "struct",
        "fields": [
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
            "name": "leafIndex",
            "type": "u64"
          },
          {
            "name": "mixer",
            "type": "pubkey"
          },
          {
            "name": "merkleTree",
            "type": "pubkey"
          }
        ]
      }
    },
    {
      "name": "merkleTreeDeployed",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "merkleTree",
            "type": "pubkey"
          },
          {
            "name": "mixer",
            "type": "pubkey"
          },
          {
            "name": "levels",
            "type": "u8"
          },
          {
            "name": "initialRoot",
            "type": {
              "array": [
                "u8",
                32
              ]
            }
          }
        ]
      }
    },
    {
      "name": "merkleTreeWithHistory",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "mixer",
            "type": "pubkey"
          },
          {
            "name": "levels",
            "type": "u8"
          },
          {
            "name": "currentRootIndex",
            "type": "u8"
          },
          {
            "name": "nextIndex",
            "type": "u32"
          },
          {
            "name": "filledSubtrees",
            "type": {
              "array": [
                {
                  "array": [
                    "u8",
                    32
                  ]
                },
                24
              ]
            }
          },
          {
            "name": "roots",
            "type": {
              "array": [
                {
                  "array": [
                    "u8",
                    32
                  ]
                },
                20
              ]
            }
          }
        ]
      }
    },
    {
      "name": "mixer",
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
          }
        ]
      }
    },
    {
      "name": "mixerConfig",
      "docs": [
        "Global mixer config, initialized once in initialize. Holds the factory that can operate the mixer."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "factory",
            "type": "pubkey"
          }
        ]
      }
    },
    {
      "name": "mixerConfigInitialized",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "mixerConfig",
            "type": "pubkey"
          },
          {
            "name": "factory",
            "type": "pubkey"
          }
        ]
      }
    },
    {
      "name": "mixerInitialized",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "mixer",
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
      "name": "validateWithdrawResult",
      "docs": [
        "Return type for validate_withdraw: recipient, fee, and relayer from proof public inputs."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "recipient",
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
    },
    {
      "name": "withdrawValidated",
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
            "name": "mixer",
            "type": "pubkey"
          },
          {
            "name": "merkleTree",
            "type": "pubkey"
          }
        ]
      }
    }
  ]
};
