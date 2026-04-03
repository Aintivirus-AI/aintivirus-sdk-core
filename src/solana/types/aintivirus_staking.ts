/**
 * Program IDL in camelCase format in order to be used in JS/TS.
 *
 * Note that this is only a type helper and is not the actual IDL. The original
 * IDL can be found at `target/idl/aintivirus_staking.json`.
 */
export type AintivirusStaking = {
  "address": "9QTPsHachE6k1FRuBnZfEW2646VMn7EnYFpdQKR3YRju",
  "metadata": {
    "name": "aintivirusStaking",
    "version": "0.1.0",
    "spec": "0.1.0"
  },
  "instructions": [
    {
      "name": "addRewards",
      "docs": [
        "State-only function to add rewards to the current staking season for an asset.",
        "Funds are held by the Factory; asset = mint (use wSOL mint for SOL)."
      ],
      "discriminator": [
        88,
        186,
        25,
        227,
        38,
        137,
        81,
        23
      ],
      "accounts": [
        {
          "name": "stakingConfig",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  116,
                  97,
                  107,
                  105,
                  110,
                  103,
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
          "name": "season",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  101,
                  97,
                  115,
                  111,
                  110
                ]
              },
              {
                "kind": "account",
                "path": "staking_config.current_stake_season",
                "account": "stakingConfig"
              }
            ]
          }
        },
        {
          "name": "assetStakeState",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  115,
                  115,
                  101,
                  116,
                  95,
                  115,
                  116,
                  97,
                  107,
                  101,
                  95,
                  115,
                  116,
                  97,
                  116,
                  101
                ]
              },
              {
                "kind": "arg",
                "path": "asset"
              }
            ]
          }
        },
        {
          "name": "seasonAsset",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  101,
                  97,
                  115,
                  111,
                  110,
                  95,
                  97,
                  115,
                  115,
                  101,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "season"
              },
              {
                "kind": "arg",
                "path": "asset"
              }
            ]
          }
        },
        {
          "name": "payer",
          "docs": [
            "Payer for rent (factory PDA has data so cannot be system transfer source)."
          ],
          "writable": true,
          "signer": true
        },
        {
          "name": "factory",
          "signer": true,
          "relations": [
            "stakingConfig"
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
      "name": "claimState",
      "docs": [
        "State-only claim function for Factory to call. Returns the reward amount to be claimed."
      ],
      "discriminator": [
        36,
        201,
        187,
        105,
        53,
        12,
        80,
        36
      ],
      "accounts": [
        {
          "name": "stakingConfig",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  116,
                  97,
                  107,
                  105,
                  110,
                  103,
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
          "name": "season",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  101,
                  97,
                  115,
                  111,
                  110
                ]
              },
              {
                "kind": "arg",
                "path": "seasonId"
              }
            ]
          }
        },
        {
          "name": "seasonAsset",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  101,
                  97,
                  115,
                  111,
                  110,
                  95,
                  97,
                  115,
                  115,
                  101,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "season"
              },
              {
                "kind": "arg",
                "path": "asset"
              }
            ]
          }
        },
        {
          "name": "stakerRecord",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  116,
                  97,
                  107,
                  101,
                  114,
                  95,
                  114,
                  101,
                  99,
                  111,
                  114,
                  100
                ]
              },
              {
                "kind": "account",
                "path": "staker"
              },
              {
                "kind": "arg",
                "path": "asset"
              }
            ]
          }
        },
        {
          "name": "seasonClaimed",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  101,
                  97,
                  115,
                  111,
                  110,
                  95,
                  99,
                  108,
                  97,
                  105,
                  109,
                  101,
                  100
                ]
              },
              {
                "kind": "account",
                "path": "staker"
              },
              {
                "kind": "arg",
                "path": "seasonId"
              },
              {
                "kind": "arg",
                "path": "asset"
              }
            ]
          }
        },
        {
          "name": "staker",
          "writable": true,
          "signer": true
        },
        {
          "name": "factory",
          "signer": true,
          "relations": [
            "stakingConfig"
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
          "name": "seasonId",
          "type": "u64"
        }
      ],
      "returns": "u64"
    },
    {
      "name": "initialize",
      "docs": [
        "Initialize the staking program (creates StakingConfig and first season)"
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
          "name": "stakingConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  116,
                  97,
                  107,
                  105,
                  110,
                  103,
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
          "name": "season",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  101,
                  97,
                  115,
                  111,
                  110
                ]
              },
              {
                "kind": "const",
                "value": [
                  1,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  0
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
          "docs": [
            "Factory PDA (signer); stored so only factory can call add_rewards, stake_state, etc."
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
      "name": "stakeState",
      "docs": [
        "State-only stake function for Factory to call.",
        "asset = mint (use wSOL mint for SOL)."
      ],
      "discriminator": [
        100,
        204,
        175,
        75,
        61,
        111,
        3,
        100
      ],
      "accounts": [
        {
          "name": "stakingConfig",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  116,
                  97,
                  107,
                  105,
                  110,
                  103,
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
          "name": "currentStakeSeason",
          "docs": [
            "Staking season PDA for the current season (holds assets vec)"
          ],
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  101,
                  97,
                  115,
                  111,
                  110
                ]
              },
              {
                "kind": "account",
                "path": "staking_config.current_stake_season",
                "account": "stakingConfig"
              }
            ]
          }
        },
        {
          "name": "assetStakeState",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  115,
                  115,
                  101,
                  116,
                  95,
                  115,
                  116,
                  97,
                  107,
                  101,
                  95,
                  115,
                  116,
                  97,
                  116,
                  101
                ]
              },
              {
                "kind": "arg",
                "path": "asset"
              }
            ]
          }
        },
        {
          "name": "seasonAsset",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  101,
                  97,
                  115,
                  111,
                  110,
                  95,
                  97,
                  115,
                  115,
                  101,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "currentStakeSeason"
              },
              {
                "kind": "arg",
                "path": "asset"
              }
            ]
          }
        },
        {
          "name": "stakerRecord",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  116,
                  97,
                  107,
                  101,
                  114,
                  95,
                  114,
                  101,
                  99,
                  111,
                  114,
                  100
                ]
              },
              {
                "kind": "account",
                "path": "staker"
              },
              {
                "kind": "arg",
                "path": "asset"
              }
            ]
          }
        },
        {
          "name": "staker",
          "writable": true,
          "signer": true
        },
        {
          "name": "factory",
          "signer": true,
          "relations": [
            "stakingConfig"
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
      "name": "startNextSeason",
      "docs": [
        "Start the next stake season (called by factory when current season expires).",
        "Per-(season, asset) totals are lazy-initialized on first stake, unstake, or add_rewards",
        "from pre-action `AssetStakeState::total_live_staked` (opening snapshot for that season)."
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
          "name": "stakingConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  116,
                  97,
                  107,
                  105,
                  110,
                  103,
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
          "name": "currentSeason",
          "docs": [
            "Current season (must have ended). PDA: [\"season\", (next_season_id - 1).to_le_bytes()]"
          ]
        },
        {
          "name": "season",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  101,
                  97,
                  115,
                  111,
                  110
                ]
              },
              {
                "kind": "arg",
                "path": "nextSeasonId"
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
          "signer": true,
          "relations": [
            "stakingConfig"
          ]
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
      "name": "unstakeState",
      "docs": [
        "State-only unstake function for Factory to call. Returns the amount to be released."
      ],
      "discriminator": [
        142,
        204,
        80,
        168,
        91,
        60,
        47,
        2
      ],
      "accounts": [
        {
          "name": "stakingConfig",
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  116,
                  97,
                  107,
                  105,
                  110,
                  103,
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
          "name": "currentSeason",
          "docs": [
            "Current season (for totals and duration when unstaking from a past season)"
          ],
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  101,
                  97,
                  115,
                  111,
                  110
                ]
              },
              {
                "kind": "account",
                "path": "staking_config.current_stake_season",
                "account": "stakingConfig"
              }
            ]
          }
        },
        {
          "name": "assetStakeState",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  97,
                  115,
                  115,
                  101,
                  116,
                  95,
                  115,
                  116,
                  97,
                  107,
                  101,
                  95,
                  115,
                  116,
                  97,
                  116,
                  101
                ]
              },
              {
                "kind": "arg",
                "path": "asset"
              }
            ]
          }
        },
        {
          "name": "currentSeasonAsset",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  101,
                  97,
                  115,
                  111,
                  110,
                  95,
                  97,
                  115,
                  115,
                  101,
                  116
                ]
              },
              {
                "kind": "account",
                "path": "currentSeason"
              },
              {
                "kind": "arg",
                "path": "asset"
              }
            ]
          }
        },
        {
          "name": "stakerRecord",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  116,
                  97,
                  107,
                  101,
                  114,
                  95,
                  114,
                  101,
                  99,
                  111,
                  114,
                  100
                ]
              },
              {
                "kind": "account",
                "path": "staker"
              },
              {
                "kind": "arg",
                "path": "asset"
              }
            ]
          }
        },
        {
          "name": "stakedSeason",
          "docs": [
            "Season the stake was recorded in (weight removal uses this season's duration when cross-season unstaking)."
          ],
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  101,
                  97,
                  115,
                  111,
                  110
                ]
              },
              {
                "kind": "account",
                "path": "staker_record.season_id",
                "account": "stakerRecord"
              }
            ]
          }
        },
        {
          "name": "staker",
          "writable": true,
          "signer": true
        },
        {
          "name": "factory",
          "signer": true,
          "relations": [
            "stakingConfig"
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
        }
      ],
      "returns": "u64"
    },
    {
      "name": "updateNextSeasonDuration",
      "docs": [
        "Update the next season duration (admin function)"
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
          "name": "stakingConfig",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": [
                  115,
                  116,
                  97,
                  107,
                  105,
                  110,
                  103,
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
          "signer": true,
          "relations": [
            "stakingConfig"
          ]
        }
      ],
      "args": [
        {
          "name": "period",
          "type": "u64"
        }
      ]
    }
  ],
  "accounts": [
    {
      "name": "assetStakeState",
      "discriminator": [
        109,
        251,
        47,
        167,
        102,
        250,
        129,
        140
      ]
    },
    {
      "name": "season",
      "discriminator": [
        76,
        67,
        93,
        156,
        180,
        157,
        248,
        47
      ]
    },
    {
      "name": "seasonAsset",
      "discriminator": [
        56,
        234,
        210,
        39,
        69,
        179,
        215,
        162
      ]
    },
    {
      "name": "seasonClaimed",
      "discriminator": [
        170,
        107,
        128,
        85,
        97,
        112,
        144,
        192
      ]
    },
    {
      "name": "stakerRecord",
      "discriminator": [
        32,
        233,
        136,
        62,
        39,
        209,
        227,
        86
      ]
    },
    {
      "name": "stakingConfig",
      "discriminator": [
        45,
        134,
        252,
        82,
        37,
        57,
        84,
        25
      ]
    }
  ],
  "events": [
    {
      "name": "claimedState",
      "discriminator": [
        81,
        89,
        214,
        72,
        64,
        219,
        48,
        20
      ]
    },
    {
      "name": "firstSeasonInitialized",
      "discriminator": [
        103,
        168,
        157,
        75,
        35,
        231,
        78,
        198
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
      "name": "nextSeasonStarted",
      "discriminator": [
        96,
        249,
        165,
        245,
        68,
        196,
        29,
        73
      ]
    },
    {
      "name": "rewardsAdded",
      "discriminator": [
        7,
        18,
        157,
        69,
        121,
        115,
        150,
        66
      ]
    },
    {
      "name": "stakedState",
      "discriminator": [
        230,
        5,
        180,
        4,
        221,
        165,
        237,
        253
      ]
    },
    {
      "name": "stakingInitialized",
      "discriminator": [
        22,
        155,
        230,
        163,
        100,
        9,
        62,
        165
      ]
    },
    {
      "name": "unstakedState",
      "discriminator": [
        98,
        119,
        95,
        124,
        86,
        170,
        61,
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
      "name": "invalidAmount",
      "msg": "Amount must be greater than zero"
    },
    {
      "code": 6002,
      "name": "currentStakeSeasonExpired",
      "msg": "Current staking season has expired"
    },
    {
      "code": 6003,
      "name": "userAlreadyStakedForAsset",
      "msg": "User already staked for this asset"
    },
    {
      "code": 6004,
      "name": "stakeSeasonNotStarted",
      "msg": "Season is not started yet"
    },
    {
      "code": 6005,
      "name": "currentSeasonActive",
      "msg": "Current season is still active"
    },
    {
      "code": 6006,
      "name": "userNotStakedInSeason",
      "msg": "User has not staked in this season"
    },
    {
      "code": 6007,
      "name": "noRewardsToClaim",
      "msg": "No reward to claim"
    },
    {
      "code": 6008,
      "name": "zeroTotalWeight",
      "msg": "Season has zero total weight for this asset"
    },
    {
      "code": 6009,
      "name": "alreadyClaimedThisSeason",
      "msg": "User already claimed this season's rewards"
    },
    {
      "code": 6010,
      "name": "noStakedBalance",
      "msg": "No staked balance to unstake"
    },
    {
      "code": 6011,
      "name": "sameValue",
      "msg": "New value must not be same with current value"
    },
    {
      "code": 6012,
      "name": "invalidSeasonId",
      "msg": "Invalid season ID"
    },
    {
      "code": 6013,
      "name": "assetNotInSeason",
      "msg": "Asset not in this season"
    },
    {
      "code": 6014,
      "name": "arithmeticError",
      "msg": "Arithmetic error"
    },
    {
      "code": 6015,
      "name": "maxSeasonAssetsReached",
      "msg": "Maximum number of assets per season (50) reached"
    },
    {
      "code": 6016,
      "name": "notAllSeasonsClaimed",
      "msg": "Must claim all seasons before unstaking"
    },
    {
      "code": 6017,
      "name": "mustWaitForNextSeason",
      "msg": "You must wait for the next season before claiming"
    },
    {
      "code": 6018,
      "name": "previousSeasonRequired",
      "msg": "Previous season account is required"
    },
    {
      "code": 6019,
      "name": "invalidPreviousSeason",
      "msg": "Invalid previous season account"
    },
    {
      "code": 6020,
      "name": "invalidSeasonAsset",
      "msg": "Invalid season asset account"
    },
    {
      "code": 6021,
      "name": "zeroWeightStake",
      "msg": "Stake weight is zero; stake near season end with larger amount or wait for next season"
    },
    {
      "code": 6022,
      "name": "liveStakeOutOfSync",
      "msg": "Recorded live stake for this asset is inconsistent with unstake amount"
    },
    {
      "code": 6023,
      "name": "invalidSeasonDuration",
      "msg": "Next season duration must be positive and fit in i64 seconds"
    }
  ],
  "types": [
    {
      "name": "assetStakeState",
      "docs": [
        "Rolling live stake for an asset (sum of active `StakerRecord.staked` for that mint).",
        "PDA: [\"asset_stake_state\", asset]"
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "asset",
            "type": "pubkey"
          },
          {
            "name": "totalLiveStaked",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "claimedState",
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
          },
          {
            "name": "weightValue",
            "type": "u64"
          },
          {
            "name": "staked",
            "type": "u64"
          },
          {
            "name": "totalRewardAmount",
            "type": "u64"
          },
          {
            "name": "totalWeightValue",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "firstSeasonInitialized",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "seasonId",
            "type": "u64"
          },
          {
            "name": "startTimestamp",
            "type": "i64"
          },
          {
            "name": "endTimestamp",
            "type": "i64"
          },
          {
            "name": "duration",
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
            "name": "oldPeriod",
            "type": "u64"
          },
          {
            "name": "newPeriod",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "nextSeasonStarted",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "seasonId",
            "type": "u64"
          },
          {
            "name": "startTimestamp",
            "type": "i64"
          },
          {
            "name": "endTimestamp",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "rewardsAdded",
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
            "name": "seasonId",
            "type": "u64"
          },
          {
            "name": "totalReward",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "season",
      "docs": [
        "Per-season metadata. PDA: [\"season\", season_id.to_le_bytes()]"
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "seasonId",
            "type": "u64"
          },
          {
            "name": "startTimestamp",
            "type": "i64"
          },
          {
            "name": "endTimestamp",
            "type": "i64"
          },
          {
            "name": "duration",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "seasonAsset",
      "docs": [
        "Per-(season, asset) totals. PDA: [\"season_asset\", season.key(), asset]"
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "season",
            "type": "pubkey"
          },
          {
            "name": "seasonId",
            "type": "u64"
          },
          {
            "name": "asset",
            "type": "pubkey"
          },
          {
            "name": "totalStaked",
            "type": "u64"
          },
          {
            "name": "totalReward",
            "type": "u64"
          },
          {
            "name": "totalWeight",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "seasonClaimed",
      "docs": [
        "Per-(staker, season_id, asset) claimed flag. PDA: [\"season_claimed\", staker, season_id, asset]"
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "claimed",
            "type": "bool"
          }
        ]
      }
    },
    {
      "name": "stakedState",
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
          },
          {
            "name": "seasonId",
            "type": "u64"
          },
          {
            "name": "weight",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "stakerRecord",
      "docs": [
        "Per-(staker, asset) record. PDA: [\"staker_record\", staker.key(), asset.as_ref()]"
      ],
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "stakedTimestamp",
            "type": "i64"
          },
          {
            "name": "staked",
            "type": "u64"
          },
          {
            "name": "weight",
            "type": "u64"
          },
          {
            "name": "seasonId",
            "type": "u64"
          },
          {
            "name": "claimedCount",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "stakingConfig",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "factory",
            "type": "pubkey"
          },
          {
            "name": "nextSeasonDuration",
            "type": "u64"
          },
          {
            "name": "currentStakeSeason",
            "type": "u64"
          },
          {
            "name": "currentSeasonStartTimestamp",
            "type": "i64"
          }
        ]
      }
    },
    {
      "name": "stakingInitialized",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "factory",
            "type": "pubkey"
          },
          {
            "name": "stakingConfig",
            "type": "pubkey"
          },
          {
            "name": "nextSeasonDuration",
            "type": "u64"
          }
        ]
      }
    },
    {
      "name": "unstakedState",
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
          },
          {
            "name": "weight",
            "type": "u64"
          }
        ]
      }
    }
  ]
};
