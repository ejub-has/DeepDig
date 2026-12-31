# Manual test checklist

**One row per Must requirement, built from the acceptance criteria in `requirements/02` and `03` (NFR-TST-01). Run it before each release.**

| Mark | Meaning |
|:----:|---------|
| 🤖 | Covered by an automated test: run `npm test` (Node 20+) |
| 🌐 | Checked in headless Chrome on 2026-12-14 (scripted smoke test) |
| ✅ | Passed |
| ⏳ | Needs a person: run it by hand and tick it |

> [!TIP]
> Start a local server with `python -m http.server 8000` in this folder and open `http://localhost:8000/?seed=12345&debug=1` for a repeatable world with the debug overlay.

## Functional (02)

| ID | How to check | Result |
|----|--------------|:------:|
| FR-WLD-01 | Out-of-bounds read returns bedrock | 🤖 ✅ |
| FR-WLD-02 | Only defined tile types in a generated world | 🤖 ✅ |
| FR-WLD-03 | Same seed, identical bytes; different seeds differ | 🤖 ✅ |
| FR-WLD-04 | Densities per layer within 25% over 10 seeds | 🤖 ✅ |
| FR-WLD-05 | At least 20 copper in the top 20 m over 20 seeds | 🤖 ✅ |
| FR-WLD-06 | Try to leave the grid left, right, bottom and top | 🤖 ✅ grid edges read as bedrock · ⏳ by hand |
| FR-PLY-01 | 5 m/s within 5% | 🤖 ✅ |
| FR-PLY-02 | Terminal velocity reached and held | 🤖 ✅ |
| FR-PLY-03 | Thrust fuel rate; no lift at 0 fuel | 🤖 ✅ |
| FR-PLY-04 | No tunneling at 30 and 144 fps | 🤖 ✅ |
| FR-PLY-05 | Change a value in `src/data/upgrades.js`, reload, see it in game | ⏳ |
| FR-PLY-08 | Camera at each world corner shows no space beyond the grid | ⏳ (bounds set to the grid) |
| FR-DIG-01 | Dirt takes 0.6 s at base drill; releasing resets | 🤖 ✅ |
| FR-DIG-02 | Stone at tier 1: not removed, "Drill too weak" shown | 🤖 ✅ 🌐 |
| FR-DIG-03 | Dug tile stays air after leaving and returning | 🤖 ✅ 🌐 |
| FR-DIG-04 | 10 dirt tiles cost 6 fuel within 5% | 🤖 ✅ |
| FR-DIG-05 | Cargo never above capacity; "Cargo full" notice | 🤖 ✅ |
| FR-DIG-06 | Dirt adds nothing to cargo | 🤖 ✅ |
| FR-ECO-01 | Shop opens only inside the zone (press E elsewhere: nothing) | 🌐 ✅ · ⏳ outside zone |
| FR-ECO-02 | 3 copper + 1 iron sells for 55 | 🤖 ✅ 🌐 |
| FR-ECO-03 | Refuel limited by capacity and cash | 🤖 ✅ |
| FR-ECO-04 | Repair limited by capacity and cash | 🤖 ✅ |
| FR-ECO-05 | All five tracks through all tiers; unaffordable shown disabled | 🤖 ✅ 🌐 |
| FR-ECO-06 | Rescue from a sealed pocket at 80 m with 0 fuel | 🤖 ✅ 🌐 |
| FR-ECO-07 | Destruction penalty applied once, cash never below 0 | 🤖 ✅ |
| FR-ECO-08 | Cash whole and ≥ 0 on every path | 🤖 ✅ |
| FR-HAZ-01 | Lava drains 20 hull per second of contact | 🤖 ✅ |
| FR-HAZ-02 | Gas burst 30 once; bubble hint visible before digging | 🤖 ✅ 🌐 |
| FR-HAZ-04 | Two hits inside 0.5 s give one damage event | 🤖 ✅ |
| FR-HAZ-05 | Grayscale screenshot: lava (hatch) and gas (rings) identifiable | 🌐 ✅ · ⏳ grayscale check |
| FR-PRG-01 | Layer name appears once per entry | ⏳ |
| FR-PRG-02 | Removing the Core Shard shows the ending | 🌐 ✅ |
| FR-SAV-01 | Close tab right after a purchase, reopen: purchase kept | ⏳ (saves after every transaction and on pause) |
| FR-SAV-03 | Continue restores cash, upgrades, position, flags and dug tiles | 🤖 ✅ 🌐 |
| FR-SAV-04 | Corrupt the stored value: message, backup kept, no crash | 🤖 ✅ 🌐 |
| FR-SAV-05 | New Game asks for confirmation when a save exists; cancel keeps it | ⏳ |
| FR-UI-01 | HUD shows depth, fuel, hull, cargo, cash and updates | 🌐 ✅ |
| FR-UI-02 | Continue disabled with no save | 🌐 ✅ |
| FR-UI-03 | Pause stops fuel and timers | ⏳ (game scene is paused, not updated) |
| FR-UI-04 | Switch tabs for 10 s: no fuel lost, pod did not move | ⏳ |
| FR-UI-06 | Complete a purchase with keyboard only, then mouse only | 🌐 keyboard ✅ · ⏳ mouse |
| FR-UI-09 | Notices for cargo full, low fuel, saved, drill too weak, rescued | 🤖 events ✅ · ⏳ visual |
| FR-INP-01 | Every action with arrows and with WASD | ⏳ |

## Non-functional (03)

| ID | How to check | Result |
|----|--------------|:------:|
| NFR-PERF-01 | 60 fps on the reference laptop over a 5-minute dig (F3 overlay) | 🌐 59 to 60 fps in software rendering · ⏳ reference machine |
| NFR-PERF-02 | Same distance at 30, 60, 144 fps within 2% | 🤖 ✅ |
| NFR-PERF-03 | 10 s stall causes no jump | 🤖 ✅ |
| NFR-PERF-04 | Memory flat over 30 minutes | ⏳ (particles pooled, tile layer culls off-screen tiles) |
| NFR-PERF-05 | Under 5 MB and title in 3 s | ✅ about 1.7 MB total |
| NFR-COMP-01 | Smoke test on latest Chrome, Edge, Firefox, Safari | 🌐 Chrome ✅ · ⏳ others |
| NFR-COMP-02 | Resize from 1280×720 to 2560×1440, no distortion | ⏳ (16:9 stage, CSS fit) |
| NFR-ACC-01 | Start to ending without a mouse | ⏳ |
| NFR-ACC-02 | Grayscale: every ore has its own shape | ⏳ |
| NFR-ACC-03 | Text ≥ 16 px, contrast ≥ 4.5:1 | ✅ by design · ⏳ contrast checker |
| NFR-ACC-04 | No effect flashes more than 3 times a second | ✅ by design (one dim pulse per 0.5 s hit, 1 Hz fuel pulse) |
| NFR-ACC-06 | Play muted: every warning is also visual | ✅ by design |
| NFR-SEC-01 | Network panel shows only same-origin requests | 🌐 ✅ |
| NFR-SEC-02 | No external script tags | ✅ |
| NFR-SEC-04 | Hand-edited invalid values rejected | 🤖 ✅ |
| NFR-SEC-05 | No secrets or private paths in the repository | ✅ |
| NFR-REL-01 | 60-minute session without crash or soft-lock | ⏳ |
| NFR-REL-02 | Storage blocked: game runs and warns | 🤖 ✅ · ⏳ private window |
| NFR-REL-03 | Unsupported version gives a clear message | 🤖 ✅ |
| FR-PRK-01..03 | Perk points from lifetime blocks; prerequisites; effects | 🤖 ✅ |
| FR-ACH-01 | Quota tiers raise sell price | 🤖 ✅ |
| FR-RLC-01/02 | One relic per layer 2 to 4 on every seed; pickup unlocks the tool | 🤖 ✅ |
| FR-VIS-01 | Pod look changes with upgrades | 👀 ✅ headless screenshot |
| FR-BIO-01 / FR-HAZ-06..08 | Biome colors and names; heat drain; gas blast; lava veins | 🤖 ✅ heat, gas, veins · 👀 ✅ biomes |
| FR-SCR-01/02 | Ruins, chests, fossils on every seed | 🤖 ✅ |
| FR-ITM-01 | Buy and use the four items; denial reasons | 🤖 ✅ · 👀 ✅ teleport in browser |
| FR-ELV-01/02 | Build station in its layer; ride from base | 🤖 ✅ · 👀 ✅ in browser |
| FR-SAV-07 | v1 save migrates to v2 | 🤖 ✅ · 👀 ✅ notice shown |
| FR-PRK-03a | Wide Bit side dig keeps the floor | 🤖 ✅ |
| FR-UI-10 | Layer banner on first visit only; HUD layer strip | 🤖 ✅ · 👀 ✅ headless |
| FR-UI-11 | Interface size Small, Medium, Large | 🤖 ✅ settings · 👀 ✅ headless |
| FR-INP-04 | Touch: move, dig, thrust, E, pause, item slot, landscape prompt | 👀 ✅ headless phone 844×390 · 📱 needs a real phone |
| FR-AUD-05 | Two mining themes, choice, volume, Off | 🤖 ✅ song data · 👀 ✅ scheduler runs, Off stops it · 👂 needs a human listen |
| FR-UI-12 | HUD live behind the shop | 👀 ✅ hull and cash changed after a repair |
| FR-DIG-08 | Half-dug tile resumes; saved | 🤖 ✅ · 👀 ✅ crack stays |
| FR-PLY-09 | Free single jump | 🤖 ✅ · 👀 ✅ keyboard and touch |
| FR-LGT-01..04 | Darkness by depth, sky light down shafts, lava light, lamp circle and upgrades | 🤖 ✅ · 👀 ✅ headless screenshots |
| FR-FUL-01 | Fuel canisters refill 10 to 20%, more deeper | 🤖 ✅ |
| FR-VIS-02 | Pod color at start, paid repaint, saved | 🤖 ✅ · 👀 ✅ desktop and phone size |
| NFR-MNT-01 | Layout as in `05`, no file over about 300 lines | ✅ largest file 241 lines |
| NFR-MNT-02 | Rules import nothing from the framework | ✅ `src/systems/` and `src/data/` never touch Phaser |
| NFR-MNT-03 | Tunable numbers only in `src/data/` | ✅ |
| NFR-MNT-04 | Every file starts with its job; comments say why | ✅ |
| NFR-TST-01 | This checklist exists | ✅ |
| NFR-HOST-01/02 | Live on GitHub Pages from one push | 🔄 repository ready; live once Pages is turned on for `main` / root (G-12) |
| NFR-LIC-01 | Every asset in `CREDITS.md` | ✅ |
| NFR-LIC-02 | `LICENSE` present | ✅ MIT |
