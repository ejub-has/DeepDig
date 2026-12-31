# Deep Dig (working title) - Requirements Set

**Single-player 2D side-scrolling mining game for the web browser. This set defines what it must do, how well, and in what order it gets built, before any code exists.**

| | |
|:--|:--|
| **Status** | ✅ Approved v0.2, 2026-12-14. Decisions recorded in `07` and `app/docs/decisions.md`. |
| **Owner** | Ejub (product owner, developer, designer) |
| **Product** | single-player 2D side-scrolling mining game that runs in a web browser and is shared by link (GitHub Pages) |
| **Scope of this set** | requirements. The game code lives in `app/`. |

## Contents

1. [Purpose](#1-purpose)
2. [Reading order](#2-reading-order)
3. [Conventions](#3-conventions)
4. [Traceability summary (area to milestone)](#4-traceability-summary-area-to-milestone)
5. [How to use these files while building](#5-how-to-use-these-files-while-building)
6. [Change log](#6-change-log)

---

## 1. Purpose

These files define what the game must do, how well it must do it, and in what order it will be built, before any code is written. They are written so that (a) you can approve or change decisions early, when changes are cheap, and (b) every later commit, issue, or Claude Code prompt can point to a requirement ID.

## 2. Reading order

```mermaid
flowchart LR
    R["00 README<br/>index"] --> V["01 Vision<br/>and scope"]
    V --> F["02 Functional<br/>FR-xxx"]
    V --> N["03 Non-functional<br/>NFR-xxx"]
    F --> B["04 Balance data<br/>tunable numbers"]
    F --> T["05 Technical<br/>constraints TC-xxx"]
    N --> T
    B --> M["06 Milestones<br/>M0 to M6"]
    T --> M
    D["07 Decisions D-xx<br/>and risks R-xx"] -.-> V
    D -.-> T
    D -.-> M
```

| # | File | Contents | Read it when |
|:-:|------|----------|--------------|
| 00 | `00-README.md` | Index, conventions, traceability | First |
| 01 | `01-vision-and-scope.md` | Concept, audience, goals, non-goals, success criteria, constraints | Before approving scope |
| 02 | `02-functional-requirements.md` | What the game does (FR-xxx) | Before each milestone |
| 03 | `03-non-functional-requirements.md` | Quality targets: performance, accessibility, security, maintainability (NFR-xxx) | Before M0 and M6 |
| 04 | `04-game-balance-data.md` | Tiles, ores, layers, stats, prices, pacing targets (tunable numbers) | During M2 to M4 |
| 05 | `05-technical-constraints.md` | Stack, architecture rules, file layout, save format (TC-xxx) | Before M0 |
| 06 | `06-milestones-and-learning-plan.md` | Milestones M0 to M6, theory first, definitions of done | Every week |
| 07 | `07-open-decisions-and-risks.md` | Decisions needing your answer (D-xx) and risks (R-xx) | **Now** |

## 3. Conventions

### Requirement IDs

| Prefix | Meaning | Example |
|--------|---------|---------|
| `FR-AAA-nn` | Functional requirement, area AAA | FR-DIG-03 |
| `NFR-AAA-nn` | Non-functional requirement | NFR-PERF-02 |
| `TC-nn` | Technical constraint | TC-06 |
| `D-nn` | Open decision | D-02 |
| `R-nn` | Risk | R-03 |
| `M0` to `M6` | Milestone | M3 |

**Functional areas**

| Code | Area | Code | Area |
|:----:|------|:----:|------|
| WLD | world | SAV | save and load |
| PLY | pod (player vehicle) | UI | interface |
| DIG | digging and ore | AUD | audio |
| ECO | economy and surface base | INP | input |
| HAZ | hazards and damage | DBG | developer support |
| PRG | progression and ending | | |

### Priority (MoSCoW)

| Code | Meaning | Release rule |
|:----:|---------|--------------|
| **M** | Must | v1.0 does not ship without it |
| **S** | Should | Included as time allows, cut in the order given in `06` |
| **C** | Could | Backlog for v1.x |
| **W** | Won't (v1) | Explicitly out of scope, listed in `01` |

> [!IMPORTANT]
> **Wording.** "Shall" marks a requirement. Each row has an acceptance criterion that can be checked by playing the game or running a defined test. If a criterion cannot be checked, rewrite the requirement.

### Status

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Approved: you reply with your decisions on 07
    Approved --> Approved: change recorded in the change log
```

Every file starts as Draft. A file becomes Approved when you reply with your decisions on `07`. Changes after approval are recorded in the change log below.

## 4. Traceability summary (area to milestone)

```mermaid
flowchart LR
    M0["M0<br/>Tooling, loop, deploy"] --> M1["M1<br/>World, movement"]
    M1 --> M2["M2<br/>Digging, fuel, HUD"]
    M2 --> M3["M3<br/>Economy loop"]
    M3 --> M4["M4<br/>Layers, hazards, ending"]
    M4 --> M5["M5<br/>Save, menus, polish"]
    M5 --> M6(["M6<br/>Release"])
```

| Area | Milestone(s) |
|------|:------------:|
| Tooling, loop, deploy (TC, NFR-PERF-02) | M0 |
| WLD (grid, bounds), PLY movement, camera, INP | M1 |
| DIG, ore, fuel, HUD basics, seeded generation | M2 |
| ECO, shop UI, notifications (first full loop) | M3 |
| Layers, hazards, ending, first balance pass | M4 |
| SAV, menus, audio, polish, accessibility | M5 |
| Acceptance testing, playtest, release | M6 |

Full requirement-by-requirement mapping is in `06-milestones-and-learning-plan.md`.

## 5. How to use these files while building

```mermaid
flowchart TD
    A["Read current milestone in 06<br/>and its requirement IDs"] --> B["Branch / commit named after<br/>the requirement"]
    B --> C{"All Must items in this<br/>milestone pass?"}
    C -- No --> D["Keep working on Must items"]
    D --> C
    C -- Yes --> E["Should / Could items allowed"]
    B -.->|"missing or wrong requirement"| F["Change the file first,<br/>add a change log line,<br/>then change the code"]
```

1. Start each work session by reading the current milestone in `06` and its listed requirement IDs.
2. Name branches and commits after the requirement, for example `feat: FR-DIG-01 dig adjacent tile`.
3. Do not start a Should or Could item until all Must items in the current milestone pass their acceptance criteria.
4. Put every tunable number in the data files described in `04` and `05`, never in logic code.
5. When you discover a missing or wrong requirement, change the file first, add a line to the change log, then change the code.
6. When prompting Claude Code later, include the file names and IDs: "Implement FR-DIG-01 to FR-DIG-04 per `02` and `04`; do not change anything outside `src/systems/mining.js`."

## 6. Change log

| Version | Date | Change |
|:-------:|------|--------|
| 0.1 | 2026-12-14 | First draft of all eight files |
| 0.2 | 2026-12-14 | Decisions D-01 to D-10 taken (log in `07`); build started in `app/` |
| 0.3 | 2026-12-14 | Expansion v1.1 from Ej's list: perks, quotas, relics, pod looks, biomes, heat, secrets, consumables, elevators, save v2 (`02` expansion section, `04` sections 11 to 16) |
| 0.4 | 2026-12-14 | Batch 2 from Ej: side-dig fix for Wide Bit, first-visit layer banners with a HUD layer strip, interface size, two music themes, live HUD behind the shop (`02` batch 2 section) |
| 0.5 | 2026-12-14 | Music restyled as mining anthems; touch controls and phone layout (FR-INP-04 raised to Should, D-08 resolved) |
| 0.6 | 2026-12-30 | Batch 3 from Ej: dig memory, free jump, fossils by depth, light and darkness, fuel canisters (`02` batch 3, `04` sections 17 and 18) |
| 0.7 | 2026-12-30 | Lamp circle and Lamp upgrade track, contrasting music themes (`02` FR-LGT-03/04, FR-AUD-05; `04` section 18) |
| 0.8 | 2026-12-30 | Pod color and paid repaint (`02` FR-VIS-02, `04` section 19); music choice without Both (FR-AUD-05) |
