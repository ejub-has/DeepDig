# 01 - Vision and Scope

**A finishable, single-player 2D mining game: dig down, collect ore, get back before the fuel runs out, upgrade, go deeper.**

## Contents

1. [Concept](#1-concept)
2. [Audience](#2-audience)
3. [Goals](#3-goals)
4. [Non-goals (Won't, v1)](#4-non-goals-wont-v1)
5. [Success criteria](#5-success-criteria)
6. [Constraints](#6-constraints)
7. [Assumptions to confirm](#7-assumptions-to-confirm)
8. [Scope tiers](#8-scope-tiers)

---

## 1. Concept

A single-player 2D side-scrolling mining game. The player pilots a small drill pod that starts at a surface base, digs down through layered terrain, collects ore into a limited cargo bay, and must return to the surface before running out of fuel. At the surface the player sells ore, refuels, repairs, and buys upgrades, then descends deeper for more valuable ore and greater danger. The game ends when the player reaches the bottom and recovers the Core Shard.

**Core loop (one trip):**

```mermaid
flowchart LR
    S(["Surface base"]) --> D["Descend (dig)"]
    D --> C["Collect ore"]
    C --> W["Watch fuel, hull, cargo"]
    W --> T["Climb back (thrust)"]
    T --> U["Sell, refuel,<br/>repair, upgrade"]
    U --> S
```

**Design pillars**

| # | Pillar | Meaning |
|:-:|--------|---------|
| 1 | Risk versus reward | every extra meter of depth pays more and costs more fuel and hull. |
| 2 | One more trip | a trip is short (about 2 to 5 minutes), and every trip ends with a visible gain. |
| 3 | Readable at a glance | ore, hazards, and limits are understandable without reading a manual. |
| 4 | Finishable | a first playthrough ends in roughly 60 to 90 minutes. |

## 2. Audience

| Audience | Need |
|----------|------|
| Ejub (owner) | A fun project that teaches JavaScript, a game framework, and clean architecture |
| Friends and family who receive the link | Open the link, understand what to do within 2 minutes, enjoy 15 to 30 minutes |
| Portfolio visitors | See a working, deployed, well-organized project with readable code and documentation |

> [!NOTE]
> Primary platform: desktop browsers with a keyboard. Phones and tablets are out of scope for v1 (decision D-08).

## 3. Goals

| ID | Goal |
|----|------|
| G-01 | Deliver a complete, playable game with a start, a loop, and an ending |
| G-02 | Learn JavaScript, the browser game loop, tile grids, and state management by building something real |
| G-03 | Deploy to a public URL that can be shared without installing anything |
| G-04 | Keep the code and the requirements clean enough to show to others |
| G-05 | Build reusable foundations (grid world, entity handling, save system) for later projects such as a tower-defense game |

## 4. Non-goals (Won't, v1)

| | Out of scope for v1 |
|:-:|---|
| ❌ | Multiplayer, accounts, leaderboards, or any server component |
| ❌ | Analytics, tracking, advertising, or monetization |
| ✅ | Mobile and touch support: added in v0.8 at Ej's request (D-08 resolved) |
| ❌ | Gamepad support |
| ❌ | Infinite or endless mode (see decision D-05) |
| ❌ | Mod support, level editor, or user-generated content |
| ❌ | 3D graphics |
| ❌ | Fog of war or limited vision (all tiles in view are visible in v1) |
| ❌ | Story, dialogue, or cutscenes beyond a short ending screen |

## 5. Success criteria

| ID | Criterion | How measured |
|----|-----------|--------------|
| SC-01 | A new player completes the first dig, sell, and refuel cycle within **5 minutes** without verbal help | Watch 3 people who have not seen the game |
| SC-02 | The game holds **60 frames per second** on a mid-range laptop with integrated graphics | Browser performance tools plus the debug overlay (FR-DBG-01) |
| SC-03 | All Must requirements pass their acceptance criteria | Checklist in `06`, milestone M6 |
| SC-04 | A full playthrough takes between **60 and 120 minutes** | Timed playtest by the owner and one other person |
| SC-05 | No crash or soft-lock in a **60-minute** test session | Playtest log, with the rescue mechanism (FR-ECO-06) exercised deliberately |
| SC-06 | v1.0 is live at a public URL | Open the URL from a different device and network |

## 6. Constraints

| Constraint | Detail |
|------------|--------|
| Time | 10 to 15 hours per week; the plan assumes about 12 |
| Experience | First JavaScript and first web game project; strong Python background |
| Budget | Free tools and free hosting only; assets must be original or free-to-use (see NFR-LIC-01) |
| Hosting | GitHub Pages, static files only |
| Tooling | No build step in v1 (see TC-03) |

## 7. Assumptions to confirm

| ID | Assumption | Confirm via |
|----|------------|:-----------:|
| A-01 | English only | - |
| A-02 | One save slot, stored in the browser | - |
| A-03 | Keyboard is the only input device | D-08 |
| A-04 | The working title "Deep Dig" is a placeholder and may collide with existing names | D-01 |
| A-05 | Pixel-art look at 32 by 32 pixel tiles | D-06 |

## 8. Scope tiers

```mermaid
flowchart LR
    VS["Vertical slice<br/>(end of M3)"] --> V1["v1.0<br/>public release"]
    V1 --> BL["v1.x backlog<br/>after release"]
```

| Tier | Contents | Rule |
|------|----------|------|
| Vertical slice (end of M3) | Dig, collect, sell, refuel, repair, buy upgrades on the first layers | First point at which the game is fun enough to show |
| v1.0 | All Must items, plus Should items in the order permitted by time | Public release |
| v1.x backlog | All Could items | After release |
