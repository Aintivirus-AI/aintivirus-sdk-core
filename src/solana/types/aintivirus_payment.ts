/**
 * Program IDL in camelCase format in order to be used in JS/TS.
 *
 * Note that this is only a type helper and is not the actual IDL. The original
 * IDL can be found at `target/idl/aintivirus_payment.json`.
 */
export type AintivirusPayment = {
  "address": "9AXguqktj6N7tsrSDSbg9yyt71wj9s1G7r4euYEmSCts",
  "metadata": {
    "name": "aintivirusPayment",
    "version": "0.1.0",
    "spec": "0.1.0"
  },
  "instructions": [
    {
      "name": "initialize",
      "docs": [
        "Initialize payment config (treasury, authority). Call once."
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
          "name": "paymentConfig",
          "writable": true,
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
            ]
          }
        },
        {
          "name": "authority",
          "writable": true,
          "signer": true
        },
        {
          "name": "factory",
          "docs": [
            "Factory signer; its pubkey is stored as authorized_factory (allowed to call record_payment_received)."
          ],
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
      "name": "recordPaymentReceived",
      "docs": [
        "Record a payment already received by treasury (e.g. factory gift card withdrawal).",
        "Callable only by the factory program."
      ],
      "discriminator": [
        3,
        28,
        55,
        122,
        54,
        116,
        124,
        48
      ],
      "accounts": [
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
            ]
          }
        },
        {
          "name": "factory",
          "docs": [
            "Factory PDA authorized in config; must sign the transaction (e.g. `invoke_signed` from factory)."
          ],
          "signer": true,
          "relations": [
            "paymentConfig"
          ]
        },
        {
          "name": "payer",
          "docs": [
            "User who pays for the payment record account (e.g. gift card redeemer)."
          ],
          "writable": true,
          "signer": true
        },
        {
          "name": "paymentRecord",
          "writable": true,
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
                  116
                ]
              },
              {
                "kind": "arg",
                "path": "orderId"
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
          "name": "orderId",
          "type": {
            "array": [
              "u8",
              32
            ]
          }
        },
        {
          "name": "buyer",
          "type": "pubkey"
        },
        {
          "name": "amount",
          "type": "u64"
        },
        {
          "name": "mint",
          "type": {
            "option": "pubkey"
          }
        }
      ]
    },
    {
      "name": "recordPaymentSol",
      "docs": [
        "Record a SOL payment. Buyer = recipient."
      ],
      "discriminator": [
        152,
        4,
        35,
        146,
        75,
        127,
        229,
        52
      ],
      "accounts": [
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
            ]
          }
        },
        {
          "name": "payer",
          "writable": true,
          "signer": true
        },
        {
          "name": "sender",
          "docs": [
            "Sender signs and sends SOL to treasury."
          ],
          "writable": true,
          "signer": true
        },
        {
          "name": "treasury",
          "writable": true
        },
        {
          "name": "paymentRecord",
          "writable": true,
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
                  116
                ]
              },
              {
                "kind": "arg",
                "path": "orderId"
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
          "name": "orderId",
          "type": {
            "array": [
              "u8",
              32
            ]
          }
        },
        {
          "name": "buyer",
          "type": "pubkey"
        },
        {
          "name": "amount",
          "type": "u64"
        }
      ]
    },
    {
      "name": "recordPaymentSpl",
      "docs": [
        "Record an SPL token payment. Buyer = recipient."
      ],
      "discriminator": [
        220,
        204,
        184,
        100,
        1,
        41,
        248,
        229
      ],
      "accounts": [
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
            ]
          }
        },
        {
          "name": "payer",
          "writable": true,
          "signer": true
        },
        {
          "name": "sender",
          "docs": [
            "Sender signs and sends SPL tokens to treasury."
          ],
          "writable": true,
          "signer": true
        },
        {
          "name": "paymentRecord",
          "writable": true,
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
                  116
                ]
              },
              {
                "kind": "arg",
                "path": "orderId"
              }
            ]
          }
        },
        {
          "name": "senderTokenAccount",
          "docs": [
            "Sender's token account (must be ATA for sender + mint; validated in handler)."
          ],
          "writable": true
        },
        {
          "name": "treasuryTokenAccount",
          "docs": [
            "Treasury's token account (owner = config.treasury, mint). Validated in handler."
          ],
          "writable": true
        },
        {
          "name": "mint"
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
        },
        {
          "name": "buyer",
          "type": "pubkey"
        },
        {
          "name": "amount",
          "type": "u64"
        }
      ]
    },
    {
      "name": "setAllowedPayments",
      "docs": [
        "Set allowed payment methods: list of SPL mint addresses (authority only). SOL is always accepted."
      ],
      "discriminator": [
        9,
        22,
        181,
        41,
        105,
        137,
        130,
        7
      ],
      "accounts": [
        {
          "name": "paymentConfig",
          "writable": true,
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
            ]
          }
        },
        {
          "name": "authority",
          "signer": true,
          "relations": [
            "paymentConfig"
          ]
        }
      ],
      "args": [
        {
          "name": "mints",
          "type": {
            "vec": "pubkey"
          }
        }
      ]
    },
    {
      "name": "updateTreasury",
      "docs": [
        "Update treasury address (authority only)"
      ],
      "discriminator": [
        60,
        16,
        243,
        66,
        96,
        59,
        254,
        131
      ],
      "accounts": [
        {
          "name": "paymentConfig",
          "writable": true,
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
            ]
          }
        },
        {
          "name": "authority",
          "signer": true,
          "relations": [
            "paymentConfig"
          ]
        },
        {
          "name": "newTreasury",
          "docs": [
            "New treasury account"
          ]
        }
      ],
      "args": []
    }
  ],
  "accounts": [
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
      "name": "paymentRecord",
      "discriminator": [
        202,
        168,
        56,
        249,
        127,
        226,
        86,
        226
      ]
    }
  ],
  "events": [
    {
      "name": "paymentConfigInitialized",
      "discriminator": [
        12,
        146,
        193,
        194,
        231,
        51,
        227,
        9
      ]
    },
    {
      "name": "paymentProcessed",
      "discriminator": [
        22,
        109,
        191,
        213,
        83,
        63,
        120,
        219
      ]
    },
    {
      "name": "treasuryUpdated",
      "discriminator": [
        80,
        239,
        54,
        168,
        43,
        38,
        85,
        145
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "invalidAddress",
      "msg": "Invalid address"
    },
    {
      "code": 6001,
      "name": "invalidAmount",
      "msg": "Invalid amount"
    },
    {
      "code": 6002,
      "name": "orderAlreadyPaid",
      "msg": "Order already paid"
    },
    {
      "code": 6003,
      "name": "unauthorized",
      "msg": "Unauthorized: only authority can call this"
    },
    {
      "code": 6004,
      "name": "mintNotAllowed",
      "msg": "Mint not in allowed list"
    },
    {
      "code": 6005,
      "name": "tooManyMints",
      "msg": "Too many allowed mints"
    },
    {
      "code": 6006,
      "name": "duplicateMint",
      "msg": "Duplicate mint in allowed list"
    }
  ],
  "types": [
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
      "name": "paymentConfigInitialized",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "authority",
            "type": "pubkey"
          },
          {
            "name": "factory",
            "type": "pubkey"
          },
          {
            "name": "treasury",
            "type": "pubkey"
          }
        ]
      }
    },
    {
      "name": "paymentProcessed",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "orderId",
            "type": {
              "array": [
                "u8",
                32
              ]
            }
          },
          {
            "name": "buyer",
            "type": "pubkey"
          },
          {
            "name": "amount",
            "type": "u64"
          },
          {
            "name": "timestamp",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "paymentRecord",
      "docs": [
        "Single payment record per order_id. Mirrors EVM PaymentRecord."
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "orderId",
            "type": {
              "array": [
                "u8",
                32
              ]
            }
          },
          {
            "name": "buyer",
            "type": "pubkey"
          },
          {
            "name": "amount",
            "type": "u64"
          },
          {
            "name": "paidAt",
            "type": "i64"
          },
          {
            "name": "mint",
            "docs": [
              "None = SOL (mode 0), Some(mint) = SPL token"
            ],
            "type": {
              "option": "pubkey"
            }
          }
        ]
      }
    },
    {
      "name": "treasuryUpdated",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "oldTreasury",
            "type": "pubkey"
          },
          {
            "name": "newTreasury",
            "type": "pubkey"
          }
        ]
      }
    }
  ]
};
