# 04 - Game Balance Data

**Every tunable number in the game: tiles, ores, layers, pod stats, upgrades, prices, hazards, and the pacing targets that judge them.**

> [!IMPORTANT]
> All numbers in this file are STARTING VALUES. They are a reasoned first guess, meant to be changed after playtesting (milestone M4 and M6). They must live in data files in the code (TC-09), so changing a number never means changing logic.

## Contents

1. [Conventions and units](#1-conventions-and-units)
2. [Tile types](#2-tile-types)
3. [Ores](#3-ores)
4. [Layers](#4-layers)
5. [Pod base stats and consumption](#5-pod-base-stats-and-consumption)
6. [Upgrade tracks](#6-upgrade-tracks)
7. [Prices and penalties](#7-prices-and-penalties)
8. [Hazard parameters](#8-hazard-parameters)
9. [Pacing targets](#9-pacing-targets)
10. [Tuning procedure](#10-tuning-procedure)

---

## 1. Conventions and units

| Item | Value |
|------|-------|
| Tile size | 1 meter by 1 meter, drawn 32 by 32 pixels |
| Depth | Row number minus 8 (surface rows are depth 0 or less) |
| Time | Seconds |
| Fuel | Units ("fuel") |
| Currency | Whole coins |
| Dig time (seconds) | Tile hardness divided by drill power |
| Fuel per meter of a straight round trip | About 1.04 at start: digging down 0.6 fuel per meter plus thrust back up 0.44 fuel per meter (see section 5) |

## 2. Tile types

| ID | Name | Hardness | Minimum drill tier | Diggable | Notes |
|---:|------|---------:|:------------------:|:--------:|-------|
| 0 | Air | - | - | - | Open space |
| 1 | Dirt | 0.6 | 1 | ✅ Yes | Layers 1 and 2, and filler elsewhere |
| 2 | Stone | 1.4 | 2 | ✅ Yes | Layers 3 and 4 |
| 3 | Hardrock | 2.4 | 3 | ✅ Yes | Layers 4 to 6 |
| 4 | Bedrock | none | - | ❌ No | World bottom and sides |
| 5 | Copper | 0.7 | 1 | ✅ Yes | Ore |
| 6 | Iron | 0.9 | 1 | ✅ Yes | Ore |
| 7 | Silver | 1.2 | 1 | ✅ Yes | Ore |
| 8 | Gold | 1.5 | 1 | ✅ Yes | Ore |
| 9 | Crystal | 2.0 | 1 | ✅ Yes | Ore |
| 10 | Core Shard | 3.0 | 1 | ✅ Yes | One per world, near the bottom; ending trigger |
| 11 | Lava | none | - | ❌ No | Hazard, damages on contact |
| 12 | Gas pocket | as the surrounding tile | as surrounding | ✅ Yes | Looks like the surrounding tile with a hint pattern; bursts when dug |
| 13 | Boulder | none | - | ❌ No | Should-have (FR-HAZ-03); falls when unsupported |

> [!NOTE]
> Ore tiles use their own hardness, not the surrounding tile's.

## 3. Ores

| Ore | Sell price per unit | Marker shape (NFR-ACC-02) | First appears at depth (m) |
|-----|--------------------:|---------------------------|---------------------------:|
| Copper | 10 | Small square | 0 |
| Iron | 25 | Diamond | 0 |
| Silver | 60 | Triangle | 50 |
| Gold | 140 | Circle | 110 |
| Crystal | 400 | Star | 180 |
| Core Shard | not sold | Large star with glow | 398 |

## 4. Layers

```mermaid
flowchart TD
    L1["1 Topsoil, 0 to 50 m<br/>Dirt"] --> L2["2 Clay Bed, 50 to 110 m<br/>Dirt"]
    L2 --> L3["3 Stoneworks, 110 to 180 m<br/>Stone"]
    L3 --> L4["4 Deep Rock, 180 to 260 m<br/>Stone and hardrock"]
    L4 --> L5["5 Magma Belt, 260 to 340 m<br/>Hardrock"]
    L5 --> L6["6 The Core, 340 to 400 m<br/>Hardrock"]
    L6 --> CS(["Core Shard<br/>rows 398 to 400"])
```

Ore and hazard values are percent of diggable tiles in that layer.

| # | Name | Depth (m) | Main tile | Copper | Iron | Silver | Gold | Crystal | Gas | Lava |
|:-:|------|-----------|-----------|-------:|-----:|-------:|-----:|--------:|----:|-----:|
| 1 | Topsoil | 0 to 50 | Dirt | 6 | 1 | 0 | 0 | 0 | 0 | 0 |
| 2 | Clay Bed | 50 to 110 | Dirt | 4 | 4 | 1.0 | 0 | 0 | 0.3 | 0 |
| 3 | Stoneworks | 110 to 180 | Stone | 0 | 4 | 3 | 0.8 | 0 | 0.5 | 0 |
| 4 | Deep Rock | 180 to 260 | Stone and hardrock | 0 | 0 | 3 | 2.5 | 0.3 | 0.6 | 0.4 |
| 5 | Magma Belt | 260 to 340 | Hardrock | 0 | 0 | 0 | 3 | 1.0 | 0.6 | 1.2 |
| 6 | The Core | 340 to 400 | Hardrock | 0 | 0 | 0 | 2.5 | 2.0 | 0.6 | 2.0 |

**Rules**

- ores of a layer replace main-tile percentages proportionally.
- A starter ore guarantee applies in layer 1 (FR-WLD-05).
- The Core Shard is placed once, in rows 398 to 400, at a seed-determined column, enclosed by hardrock.

## 5. Pod base stats and consumption

| Stat | Starting value | Notes |
|------|----------------|-------|
| Hull | 100 | Upgrade track |
| Fuel capacity | 40 | Upgrade track |
| Cargo capacity | 8 | Upgrade track |
| Drill power | 1.0 | Upgrade track |
| Horizontal speed | 5 m/s | Not upgraded in v1 |
| Gravity | 20 m/s squared | Tunable |
| Terminal fall speed | 14 m/s | Tunable |
| Thrust climb speed | 4.5 m/s | Upgrade track (Engine) |
| Fuel use while digging | 1.0 per second | Constant |
| Fuel use while thrusting | 2.0 per second | Upgrade track (Engine) lowers it |
| Fuel use otherwise | 0 | Falling and walking are free |

**Check of the round-trip figure in section 1:**

| Leg | Calculation | Fuel per meter |
|:----|:------------|---------------:|
| Digging down | digging dirt costs 0.6 seconds per meter, so 0.6 fuel per meter | 0.6 |
| Climbing back up | climbing at 4.5 m/s costs 2.0 divided by 4.5 | about 0.44 |
| **Total** | | **about 1.04** |

> [!NOTE]
> A full 40-unit tank therefore reaches about 38 meters of straight shaft and back, less when digging sideways. This is intentional: early trips stay in layer 1.

## 6. Upgrade tracks

Cost is the price to buy that tier. Tier 1 is the starting state.

| Tier | Drill power (cost) | Fuel capacity (cost) | Cargo capacity (cost) | Hull (cost) | Engine climb speed / thrust fuel per second (cost) |
|:----:|-------------------:|---------------------:|----------------------:|------------:|---------------------------------------------------:|
| 1 | 1.0 (start) | 40 (start) | 8 (start) | 100 (start) | 4.5 / 2.0 (start) |
| 2 | 1.5 (250) | 60 (150) | 14 (200) | 150 (150) | 5.5 / 1.8 (300) |
| 3 | 2.2 (900) | 90 (600) | 22 (700) | 220 (600) | 6.5 / 1.6 (1,000) |
| 4 | 3.2 (3,200) | 130 (2,200) | 34 (2,500) | 320 (2,200) | 8.0 / 1.4 (3,500) |
| 5 | 4.5 (11,000) | 190 (8,000) | 50 (9,000) | 450 (8,000) | 10.0 / 1.2 (12,000) |

> [!NOTE]
> Cost to buy every tier of every track: **about 75,370 coins** (66,450 for the five tracks above plus 8,920 for the Lamp in section 18). A full completion is not expected to need all of it.

## 7. Prices and penalties

| Item | Value |
|------|-------|
| Refuel | 0.5 coin per fuel unit, rounded up per purchase |
| Repair | 0.5 coin per hull point, rounded up per purchase |
| Emergency rescue (FR-ECO-06) | Lose all cargo and 5 percent of cash (rounded down) |
| Pod destroyed (FR-ECO-07) | Lose all cargo and 10 percent of cash (rounded down) |
| Starting cash | 0 |
| Starting state | Full fuel, full hull, empty cargo, all tier 1 |

## 8. Hazard parameters

| Item | Value |
|------|-------|
| Lava damage | 20 hull per second of contact |
| Gas burst | 30 hull, once |
| Fall damage threshold | 10 m/s landing speed; 5 hull per 1 m/s above it |
| Invulnerability after a hit | 0.5 seconds |
| Boulder damage (Should) | 40 hull |

## 9. Pacing targets

These are the checks that decide whether the numbers are right.

| ID | Target |
|----|--------|
| PT-01 | First sell happens within 3 minutes of starting a new game |
| PT-02 | First upgrade is bought within 8 minutes |
| PT-03 | Layer 3 is reached in 20 to 30 minutes |
| PT-04 | Average trip lasts 2 to 5 minutes |
| PT-05 | First playthrough to the ending takes 60 to 90 minutes |
| PT-06 | The player is never unable to progress: with any fuel and cash state, there is a path to continue (see FR-ECO-06, FR-ECO-07) |

## 10. Tuning procedure

```mermaid
flowchart LR
    A["Play a full session<br/>with a stopwatch, fixed seed"] --> B["Note time of each<br/>section 9 target"]
    B --> C["Change at most<br/>two numbers"]
    C --> D["Log change and reason<br/>in docs/tuning-log.md"]
    D --> E["Re-run the<br/>target checks"]
    E --> A
```

1. Play a complete session with a stopwatch and note the time of each target in section 9.
2. Change at most two numbers per session, and write the change and the reason in a tuning log (`docs/tuning-log.md`).
3. Use a fixed seed for comparisons (FR-DBG-02).
4. Prefer changing costs and densities before changing movement or fuel rates, because those affect feel.
5. Re-run the target checks after each change.

---

## 11. Perks (expansion)

| Milestone | Lifetime blocks mined | Points so far |
|:---------:|----------------------:|--------------:|
| 1 | 40 | 1 |
| 2 | 120 | 2 |
| 3 | 250 | 3 |
| 4 | 450 | 4 |
| 5 | 750 | 5 |
| 6 | 1,200 | 6 |

| Branch | Perk 1 | Perk 2 (needs perk 1) |
|--------|--------|-----------------------|
| Drill | Sharp Bit: dig time × 0.85 | Wide Bit: also clears plain rock on both sides of the dug tile |
| Fortune | Prospector: 10% chance of double ore | Lucky Strike: chance rises to 25% |
| Engine | Lean Mix: dig and thrust fuel × 0.85 | Heat Sink: heat damage × 0.5 |

## 12. Ore quotas (expansion)

| Ore | Tier 1 quota | Tier 2 quota | Buff per tier |
|-----|-------------:|-------------:|:-------------:|
| Copper | 60 | 200 | +10% value |
| Iron | 50 | 150 | +10% value |
| Silver | 40 | 120 | +10% value |
| Gold | 25 | 80 | +10% value |
| Crystal | 12 | 40 | +10% value |
| Fossil | 10 | 30 | +10% value |

## 13. Relics (expansion)

| Relic | Layer | Effect |
|-------|:-----:|--------|
| Diamond Tip | 3 Stoneworks | Drill counts as one tier higher |
| Cooling Coil | 4 Deep Rock | Immune to heat zones |
| Burst Drill | 5 Magma Belt | F key: clear 3×3 around the pod, ore collected; cooldown 25 s |

## 14. Heat and veins (expansion)

| Item | Value |
|------|-------|
| Heat starts at depth | 260 m (Magma Belt) |
| Heat drain, layer 5 / layer 6 | 2 / 4 hull per second |
| Lava vein length | 1 to 3 tiles downward; seed chance divided by the mean length (2) so density holds |
| Gas explosion radius | 1 tile (3×3), plain rock only |

## 15. Secrets (expansion)

| Item | Value |
|------|-------|
| Fossil ore | 90 coins, marker: bone (cross), layers 1 to 3, 3 veins per layer, 4 to 6 tiles each |
| Ruins | 1 per layer in layers 2 to 5: 7 × 5 brick room (hardness 1.0, tier 1), chest inside |
| Chest | 150 + 4 × depth coins, rounded down |

## 16. Consumables and elevators (expansion)

| Item | Price | Carry limit | Effect |
|------|------:|:-----------:|--------|
| Dynamite (key 1) | 60 | 5 | Clears 3×3 around the pod except bedrock, lava, relics and the Core Shard; ore inside is collected |
| Repair Kit (key 2) | 90 | 3 | +50 hull |
| Fuel Can (key 3) | 60 | 3 | +25 fuel |
| Teleporter (key 4) | 150 | 2 | To the base, cargo kept |

| Elevator station | Layer | Build cost |
|------------------|:-----:|-----------:|
| Stoneworks | 3 | 600 |
| Deep Rock | 4 | 1,500 |
| Magma Belt | 5 | 3,000 |
| The Core | 6 | 5,000 |

## 17. Fuel canisters (batch 3)

| Layer | Topsoil | Clay Bed | Stoneworks | Deep Rock | Magma Belt | The Core |
|-------|---------|----------|------------|-----------|------------|----------|
| Share of tiles (%) | 0.1 | 0.2 | 0.3 | 0.45 | 0.6 | 0.75 |

Hardness 0.8, any drill. Refill: 10 to 20% of the full tank, rolled per tile.

Fossil veins per layer, top to bottom: 1, 2, 3, 4, 5, 6 (4 to 6 tiles each).

## 18. Light (batch 3)

| Setting | Value |
|---------|-------|
| Sky light | 15, full strength straight down open columns, minus 1 per tile sideways |
| Lava light | 11, minus 1 per open tile, minus 4 per rock tile |
| Lamp | Circle; level at the pod by tier, times 1 minus (distance / reach)³; × 0.7 behind rock |
| Lamp off | Level 8, 3 blocks |
| Ambient floor | 0.5 at 0 m, 0.3 at 12 m, 0.16 at 50 m, 0.07 at 180 m, 0.03 at 400 m |
| Jump | 7.2 m/s up, peak about 1.3 m |

| Lamp tier | Reach (blocks) | Strength (level of 15) | Cost |
|-----------|----------------|------------------------|------|
| 1 | 5.5 | 12 | 0 |
| 2 | 6.5 | 12.75 | 120 |
| 3 | 8 | 13.5 | 500 |
| 4 | 9.5 | 14.25 | 1,800 |
| 5 | 11 | 15 | 6,500 |

## 19. Pod color

| Setting | Value |
|---------|-------|
| Colors | Purple (default), Blue, Green, Yellow, Orange, Red, Pink, White |
| First choice, before a new game | Free |
| Repaint in the shop | 1,000 |
