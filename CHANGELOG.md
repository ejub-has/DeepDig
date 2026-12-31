# Changelog

**One entry per milestone tag (NFR-MNT-06).**

| Tag | Date | Change |
|-----|------|--------|
| `v0.0-foundations` | 2026-12-14 | M0: repository layout, MIT license, Phaser 4.3.0 pinned in `vendor/`, raw-loop exercise in `sandbox/` |
| `v0.5-feature-complete` | 2026-12-14 | M1 to M5 in one build session: tile world and grid collision; seeded generation with six layers and caves; digging, fuel and cargo; shop with sell, refuel, repair and five upgrade tracks; rescue and destruction; lava and gas; Core Shard ending; save and load with validation and backup; title, pause, settings, statistics, credits; synthesized sound; hints; debug overlay. 35 automated tests. Boulders cut (G-11). |
| `v0.5.1` | 2026-12-14 | Fix: digging left never started, because the left-side wall check covered zero columns. Shop scrolls when it doesn't fit. Shop and pause menu get an 8-bit skin (G-16). 36 tests. |
| `v0.5.2` | 2026-12-14 | The 8-bit skin now covers every screen and HUD element: title, HUD, notices, hints, layer banner, debug overlay, settings, statistics, controls, credits, ending and dialogs. |
| `v0.6.0` | 2026-12-14 | Expansion v1.1: perk tree from lifetime blocks, ore quotas, three relics, evolving pod sprite, named biomes, heat zones, explosive gas, lava veins, ruins, chests, fossils, four consumables, depth elevators, save format v2 with migration. Shop tabs. 51 tests (G-17 to G-29). |
| `v0.7.0` | 2026-12-14 | Batch 2: Wide Bit side digs no longer dig the floor; layer banner only on first visit, plus a HUD layer strip; interface size Small, Medium, Large; two original music themes with choice and volume; HUD stays live behind the shop. 55 tests (G-30 to G-34). |
| `v0.8.0` | 2026-12-14 | Music rewritten as two mining anthems. Phone and tablet play: touch buttons, tappable items, auto-fit interface, landscape prompt, Add to Home Screen. 55 tests (G-35 to G-38). |
| `v0.8.1` | 2026-12-14 | Fix: the hint card's Got it and Turn off hints buttons now respond to clicks and taps. 56 tests (G-39). |
| `v0.8.2` | 2026-12-14 | Fix: the live site kept serving the old stylesheet, so the hint fix didn't show. Asset URLs now carry the release number. H closes a hint. 57 tests (G-40). |
| `v0.9.0` | 2026-12-30 | Batch 3: half-dug blocks keep their progress; free single jump (Space); fossils by depth; light and darkness with sky light down openings, glowing lava and a flashlight (L); buried fuel canisters. 65 tests (G-41 to G-45). |
| `v0.10.0` | 2026-12-30 | The lamp shines in a circle around the pod and has its own five-tier upgrade track; light edges are smooth. Ore Rush is a new fast major-key tune and Deep Shaft Anthem is slower and heavier. 70 tests (G-46 to G-49). |
| `v0.11.0` | 2026-12-30 | Pick your pod's color before a new game, repaint for 1,000 in the shop. Music choice is Anthem, Ore Rush or Off. 74 tests (G-50 to G-52). |

> [!NOTE]
> M1 to M5 were built and verified together in one session, so they share the `v0.5-feature-complete` tag instead of having `v0.3` and `v0.4` tags of their own.
