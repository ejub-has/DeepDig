# 06 - Milestones and Learning Plan

**Seven milestones, about 84 to 91 hours over about 7 to 8 weeks. Each one goes theory, then build, then prove.**

```mermaid
flowchart LR
    T["Theory first"] --> Q["Recall questions"] --> B["Build"] --> P["Prove against<br/>listed requirements"]
```

Each milestone starts with theory, then builds, then proves the result against the listed requirements. The estimates assume about 12 hours per week and a first-time JavaScript developer. Re-estimate after M1 using the hours you actually spent.

## Contents

1. [Overview](#1-overview)
2. [Cut line](#2-cut-line)
3. [Milestones](#3-milestones)
   - [M0 - Foundations](#m0---foundations-week-1) · [M1 - World and pod](#m1---world-and-pod-week-2) · [M2 - Digging and ore](#m2---digging-and-ore-week-3) · [M3 - Economy loop](#m3---economy-loop-vertical-slice-week-4) · [M4 - Depth and hazards](#m4---depth-and-hazards-week-5) · [M5 - Persistence and polish](#m5---persistence-and-polish-weeks-6-to-7) · [M6 - Release](#m6---release-week-8)
4. [Requirement coverage check](#4-requirement-coverage-check)
5. [Weekly routine (suggested)](#5-weekly-routine-suggested)

---

## 1. Overview

```mermaid
timeline
    title Milestones by week (at 12 h/week)
    Week 1 : M0 Foundations
    Week 2 : M1 World and pod
    Week 3 : M2 Digging and ore
    Week 4 : M3 Economy loop (vertical slice)
    Week 5 : M4 Depth and hazards
    Weeks 6 to 7 : M5 Persistence and polish
    Week 8 : M6 Release
```

| Milestone | Name | Hours (estimate) | Weeks (at 12 h/week) | Result you can show |
|:---------:|------|-----------------:|---------------------:|---------------------|
| M0 | Foundations | 10 to 12 | 1 | Live URL; a moving square at a steady speed |
| M1 | World and pod | 12 to 15 | 1 | Pod walks, falls, thrusts, collides on a tile world |
| M2 | Digging and ore | 12 | 1 | Dig tiles, collect ore, fuel drains |
| M3 | Economy loop (vertical slice) | 15 | 1 to 1.5 | First complete dig, sell, refuel, upgrade loop |
| M4 | Depth and hazards | 12 | 1 | Six layers, hazards, ending, first balance pass |
| M5 | Persistence and polish | 15 | 1.5 | Save, menus, audio, art, accessibility |
| M6 | Release | 8 to 10 | 1 | Playtested, tagged, shared v1.0 |
| **Total** | | **about 84 to 91** | **about 7 to 8** | |

## 2. Cut line

If time runs short, cut Should items in this order (first cut first).

> [!WARNING]
> Must items are never cut; if a Must item cannot fit, change the plan with a decision, not silently.

| Order | Should item cut |
|:-----:|-----------------|

| 1 | FR-WLD-07 caves |
| 2 | FR-HAZ-03 boulders |
| 3 | FR-PRG-03 statistics screen |
| 4 | FR-UI-08 credits screen |
| 5 | FR-DBG-02 URL parameters |
| 6 | FR-PLY-06 fall damage |
| 7 | FR-UI-07 first-time hints (last to cut, because of success criterion SC-01) |

## 3. Milestones

### M0 - Foundations (week 1)

**Theory first.** The game loop: input, update, render; elapsed time and per-second rates; why tile games store the world as data separate from the picture; how ES modules, a local server, and static hosting fit together.

**Recall questions (answer before building).**
1. What would change on a 144 Hz monitor if movement were defined per frame instead of per second?
2. Why must the update step never draw, and the render step never change state?
3. Why does a module-based page not work when opened directly from disk?

**Build.**
- Create the repository, license, README, and layout from `05` section 4.
- Run a local server (TC-04); deploy an empty page to GitHub Pages; confirm the live URL.
- Write a raw loop with no framework: a square moves at 200 pixels per second using elapsed time. Test it by capping the frame rate in the browser developer tools.
- Download and pin the framework (TC-02, `vendor/VERSION.txt`), then show one framework scene with the same moving square.
- Complete the official "Making your first Phaser game" tutorial from the framework's site, if time remains.

**Requirements in scope.** TC-01 to TC-05, TC-07, TC-15, TC-19, TC-20, NFR-PERF-02, NFR-PERF-03, NFR-HOST-01, NFR-HOST-02, NFR-LIC-02, NFR-SEC-02, NFR-SEC-05.

> [!IMPORTANT]
> **Done when.** The live URL loads; the square covers the same distance in 5 seconds at 30, 60, and 144 frames per second (within 2 percent); the framework is pinned; the repository has no external script tags.

---

### M1 - World and pod (week 2)

**Theory first.** Tile grids as arrays; converting between tile and pixel coordinates; axis-aligned box collision against a grid; why tunneling happens and how the time cap and small steps prevent it; camera follow and clamping.

**Recall questions.**
1. Given tile size 32, which tile contains the pixel position (100, 70)?
2. If a pod falls 20 pixels in one frame and tiles are 32 pixels, how can it still pass through a floor?
3. Why is the world array the source of truth and not the sprites?

**Build.** World array filled with a simple flat layout; tile drawing; pod movement, gravity, collision; camera follow and clamping; keyboard input recorded as held-key state; decide collision approach (D-04).

**Requirements in scope.** FR-WLD-01, FR-WLD-02, FR-WLD-06, FR-PLY-01, FR-PLY-02, FR-PLY-04, FR-PLY-08, FR-INP-01 (movement and thrust keys), TC-06, TC-08, TC-13, NFR-PERF-01 (initial check).

> [!IMPORTANT]
> **Done when.** The pod walks, falls, lands, and thrusts upward on a test world without passing through tiles at 30 and 144 frames per second, and the camera never shows outside the world.

---

### M2 - Digging and ore (week 3)

**Theory first.** Seeded pseudo-random numbers and determinism; progress over time (a timer that resets); resource limits as game design (fuel and cargo create decisions); events as the link between state and the HUD.

**Recall questions.**
1. Why must the same seed always give the same world, and how would you test that?
2. What should happen to dig progress if the player lets go of the key halfway?
3. Which part of the code should be allowed to change the cargo count?

**Build.** Seeded generation of dirt with copper and iron; dig timing; ore into cargo; fuel use for digging and thrust; HUD with depth, fuel, hull, cargo, cash; "Cargo full" and "Drill too weak" notices.

**Requirements in scope.** FR-WLD-03, FR-WLD-05, FR-DIG-01 to FR-DIG-06, FR-PLY-03, FR-PLY-05, FR-UI-01, FR-UI-09 (partial), TC-09 to TC-12, NFR-MNT-02, NFR-MNT-03.

> [!IMPORTANT]
> **Done when.** A player can dig down, collect copper until cargo is full, watch fuel fall, and run out of fuel; the same seed reproduces the same world; the dig time of dirt is 0.6 seconds at base drill (within 0.1 second).

---

### M3 - Economy loop, vertical slice (week 4)

**Theory first.** Economy as a loop (income, costs, upgrades); soft-locks and how to design them out; screens that overlay a running game; validating money math with integers.

**Recall questions.**
1. Draw the money flow of one trip. What are the three ways a player can end a trip, and what does each cost?
2. Name a situation where the player can be stuck forever. Which requirement removes it?
3. Why must cash be a whole number?

**Build.** Surface base and shop zone; shop overlay with sell, refuel, repair, and five upgrade tracks; rescue and destruction rules; low-fuel warning; keyboard and mouse navigation of the shop.

**Requirements in scope.** FR-ECO-01 to FR-ECO-09, FR-UI-06, FR-UI-09, FR-INP-01 (interact, rescue), `04` sections 6 and 7.

> [!IMPORTANT]
> **Done when.** A first-time player (not you) completes dig, sell, refuel, and one upgrade without help; rescue works from a sealed pocket with no fuel (PT-06); tag `v0.3-vertical-slice`; share a link with one person and collect their comments.

---

### M4 - Depth and hazards (week 5)

**Theory first.** Weighted random choice; layered generation; difficulty curves and telegraphing (the player must be able to see danger before it hurts); invulnerability windows and why they exist.

**Recall questions.**
1. How do you place an ore with a 3 percent chance in a layer using one random number per tile?
2. Why is an unavoidable hazard bad design, and which requirement guards against it?
3. How would you tell whether the economy is too generous?

**Build.** Six layers with the `04` densities; lava and gas hazards; invulnerability; layer-name notices; Core Shard and ending screen; first balance pass against PT-01 to PT-06 using a fixed seed; Should items FR-PLY-06, FR-HAZ-03, FR-WLD-07 only if time allows (see cut line).

**Requirements in scope.** FR-WLD-04, FR-HAZ-01, FR-HAZ-02, FR-HAZ-04, FR-HAZ-05, FR-PRG-01, FR-PRG-02, `04` sections 4, 8, 9, and 10.

> [!IMPORTANT]
> **Done when.** A complete run from surface to ending is possible; pacing targets are recorded in the tuning log, with the gaps noted; tag `v0.4-full-run`.

---

### M5 - Persistence and polish (weeks 6 to 7)

**Theory first.** Serialization and versioning; defensive validation of stored data; browser autoplay rules; accessibility basics (contrast, shape-and-color coding, motion).

**Recall questions.**
1. What can go wrong when loading a save written by an older version of the game?
2. Why must data from browser storage be treated as untrusted?
3. How can a player with no color vision tell copper from iron?

**Build.** Save and load with validation, backup, and confirmation prompts; title, pause, and settings screens; auto-pause on tab hide; sound effects and mute; art pass with licensed or original assets and `CREDITS.md`; markers and contrast checks; hints; statistics screen if time allows.

**Requirements in scope (Must).** FR-SAV-01, FR-SAV-03 to FR-SAV-05, FR-UI-02 to FR-UI-04, NFR-ACC-01 to NFR-ACC-04, NFR-ACC-06, NFR-SEC-04, NFR-REL-02, NFR-REL-03, NFR-LIC-01.

**Requirements in scope (Should, in the order the cut line allows).** FR-UI-07, FR-AUD-01, FR-AUD-02, FR-UI-05, FR-PLY-07, FR-DIG-07, FR-INP-02, FR-DBG-01, FR-SAV-02, NFR-ACC-05, NFR-SEC-03, FR-PRG-03, FR-UI-08, FR-DBG-02.

> [!IMPORTANT]
> **Done when.** Closing and reopening the tab restores the exact state; a corrupted save does not crash the game; the game is playable with the keyboard alone and muted; every asset is in `CREDITS.md`; tag `v0.5-feature-complete`.

---

### M6 - Release (week 8)

**Theory first.** Acceptance testing against written criteria; test reproducibility through seeds; what to measure in a playtest.

**Recall questions.**
1. What is the difference between a bug and a missing requirement?
2. How will you tell which problems matter most from three playtests?

**Build and verify.**
- Run the full manual test checklist (`docs/test-checklist.md`, NFR-TST-01) against every Must requirement.
- Verify non-functional targets: frames per second, load size, memory growth, browsers, accessibility, network requests.
- Playtest with three people who have not seen the game; record their time to first sell and where they hesitated.
- Fix the highest-impact problems; update `README.md` with controls and a screenshot; final tuning pass.
- Tag `v1.0`, confirm the public URL from another device, and share it.

**Requirements in scope.** All Must items; SC-01 to SC-06; NFR-PERF-01, NFR-PERF-04, NFR-PERF-05, NFR-COMP-01, NFR-COMP-02, NFR-SEC-01 (network panel shows only same-origin requests), NFR-TST-01, NFR-MNT-06, NFR-REL-01.

> [!IMPORTANT]
> **Done when.** Success criteria SC-01 to SC-06 all pass, or any miss is recorded with a decision.

## 4. Requirement coverage check

> [!NOTE]
> Two coding-practice requirements apply to every milestone and are reviewed at the end of each one: NFR-MNT-01 (file layout and file length) and NFR-MNT-04 (comments that explain why, and a one-line job statement at the top of each file).

Every Must requirement in `02` is assigned to a milestone above. Requirements not named in a milestone are Could items or are covered by a milestone's non-functional list: FR-WLD-08, FR-ECO-10, FR-SAV-06, FR-AUD-03, FR-INP-03, FR-INP-04, FR-DBG-03.

## 5. Weekly routine (suggested)

| Session | Length | Activity |
|:-------:|-------:|----------|
| 1 | 2 hours | Theory and recall questions for the milestone, written in your own words |
| 2 | 3 hours | Build, first half |
| 3 | 3 hours | Build, second half |
| 4 | 2 hours | Test against the milestone's requirements, update the tuning log and the change log |
| Optional | 2 hours | Share a build, collect feedback, refactor |
