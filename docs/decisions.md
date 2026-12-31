# Decisions

**Every open question answered without waiting for input, as Ej asked on 2026-12-14. Each row says what was chosen and why.**

| | |
|:--|:--|
| **Status** | ✅ In effect from 2026-12-14 (before M1) |
| **Scope** | D-01 to D-10 from `requirements/07-open-decisions-and-risks.md`, plus G-01 to G-16: gaps found while building and later requests |
| **Rule** | ⚠️ marks a choice that differs from the recommended default or from a constraint in `05`. Those are listed first in the summary. |

## Summary

```mermaid
flowchart LR
    A["D-01 to D-10<br/>open decisions"] --> B["8 take the<br/>recommended default"]
    A --> C["2 differ ⚠️<br/>D-04 collision, D-06 art"]
    G["G-01 to G-15<br/>gaps found while building"] --> E["3 differ from 05 ⚠️<br/>G-04 sound, G-05 UI, G-12 hosting"]
```

> [!IMPORTANT]
> **Deviations to review.** D-04 (own grid collision instead of framework physics), D-06 (art drawn in code instead of a PNG tileset), G-04 (synthesized sound instead of OGG and MP3 files), G-05 (menus built as HTML overlays), and G-12 (no GitHub repository yet, so no live URL). Each is reversible and explained below.

## Open decisions (D-xx)

| ID | Decision | Choice | Why |
|----|----------|:------:|-----|
| D-01 | Title and repo name | (c) temporary | "Deep Dig" stays the working title. Check for name clashes before release (M6). Storage keys keep the `deepdig.` prefix. |
| D-02 | Framework version | (a) Phaser 4.3.0 | Latest release on npm on 2026-12-14 (released 2026-12-10). Every API the game uses worked on the first run, so no fallback to 3.x was needed. |
| D-03 | Framework delivery | (a) vendored | `vendor/phaser.min.js`, 1.56 MB, SHA-256 in `vendor/VERSION.txt`. No third-party request at runtime (NFR-SEC-01/02). |
| D-04 ⚠️ | Collision | (b) own grid collision | The rules must run without the framework (NFR-MNT-02), so collision is a 70-line plain function in `src/systems/physics.js`. That lets the Node tests prove "no tunneling at 30 and 144 fps" (FR-PLY-04) and "same distance at any frame rate" (NFR-PERF-02) automatically. The world array is read directly, so TC-13 holds by construction. The 5 to 10 extra hours did not apply here. |
| D-05 | How the game ends | (a) Core Shard, then continue | Finite and testable (PT-05). |
| D-06 ⚠️ | Art | original art drawn in code | Tiles, pod and effects are drawn with the canvas API at startup (`src/ui/art.js`, `src/ui/sprites.js`). Zero licensing risk (NFR-LIC-01), no image downloads, and ores carry shapes from the start (NFR-ACC-02). This differs from TC-18 (PNG files); the canvases can be exported to PNG later if wanted. |
| D-07 | Destruction penalty | (a) cargo + 10% cash | As in FR-ECO-07. |
| D-08 | Mobile and touch | (a) out of scope | Keyboard only in v1. |
| D-09 | World size | (a) 64 × 410 | Save stays about 4.6 KB. |
| D-10 | Language | (a) JavaScript | No build step (TC-03). |

## Gaps found while building (G-xx)

| ID | Question the docs left open | Choice | Why |
|----|-----------------------------|--------|-----|
| G-01 | When can the pod dig sideways? | Only when standing on ground and pressed against the wall. Digging down slides the pod over the tile's column. | The pod (0.8 × 0.8 m) then always fits the hole it makes, so it never wedges between rows. |
| G-02 | How to make 30, 60 and 144 fps behave the same | Fixed 240 Hz simulation step inside the 50 ms frame cap | Results are identical, not just close. Tests show under 2% difference (NFR-PERF-02). |
| G-03 | Soft-lock: at the base with no fuel and no cash | The shop tops the tank up to 25% for free when the player cannot afford fuel | Without it, a broke player with an empty tank at the surface is stuck forever, which breaks PT-06. Value in `src/data/prices.js`. |
| G-04 ⚠️ | Sound files (TC-16 asks for OGG and MP3) | Effects synthesized live with the Web Audio API (`src/systems/audio.js`) | Original by construction, no files to license or download, and it starts only after the first key or click (FR-AUD-02). |
| G-05 ⚠️ | How to style menus, shop and HUD | HTML overlays owned by Phaser overlay scenes (Hud, Shop, Pause, Ending), styled with the dark-glass `ui-design` skill | Real buttons give keyboard and mouse use for free (FR-UI-06), crisp 16 px text at any size (NFR-ACC-03), and the glass look. The scene structure of TC-08 is kept. |
| G-06 | Lava damage per second vs the 0.5 s invulnerability | Lava is solid; contact deals 10 hull per 0.5 s window | Exactly 20 hull per second and still "two hits in the window are one event" (FR-HAZ-04). |
| G-07 | Effect of tank and hull upgrades on current values | Tank keeps current fuel; hull upgrade adds the new points | A hull purchase is felt at once; fuel still has to be bought. |
| G-08 | Save format for changed tiles | Base64 bitset of tiles dug to air | Constant 4.4 KB whatever the player digs. |
| G-09 | Can the player dig under the shop? | No: the landing pad (columns 9 to 18 at ground level) is bedrock, and columns 0 and 63 are bedrock walls | The shop always has a floor; edges are visible. |
| G-10 | Keyboard handling | Own held-key module (`src/systems/input.js`), Phaser keyboard and audio turned off | One place for key state; most recent direction wins (FR-INP-02); keys are released when the tab loses focus. |
| G-11 | Boulders (FR-HAZ-03, Should) | Not built | Second on the cut line in `06`. Tile ID 13 is reserved. |
| G-12 | Hosting (NFR-HOST-01/02, TC-19/20) | Public repository `ejub-has/DeepDig`, GitHub Pages from branch `main`, root, at https://ejub-has.github.io/DeepDig/ (2026-12-14) | Free for public repositories, no build step, and Ej can turn it on or off in Settings → Pages (steps in the README). |
| G-13 | Gas pocket hardness in the mixed layer 4 | Uses stone | The layer is mostly stone at its top. |
| G-14 | Hints | Three hints (dig, sell, fuel), each once per save; can be turned off in Settings or on the hint card | FR-UI-07 and SC-01. |
| G-15 | Smallest text | 16 px everywhere in the UI | NFR-ACC-03 at 1080p. |
| G-16 | Ej asked for an 8-bit look on all menus and UI (2026-12-14) | The whole interface (title, HUD, notices, hints, layer banner, debug overlay, shop, pause, settings, statistics, controls, credits, ending, confirm dialogs) uses one retro skin: white pixel frame, flat colors, hard shadows, segmented bars, a blinking ▶ cursor, and two OFL pixel fonts shipped in `assets/fonts/`. The dark-glass tokens stay as the base | Classic console menus, applied everywhere so the UI reads as one style. The fonts' license allows free use and redistribution (NFR-LIC-01). The shop now scrolls when it doesn't fit |
| G-17 | Expansion list from Ej (2026-12-14): how much to build | All three groups, as Should-priority requirements added to `02` and `04` (v1.1), on top of the finished M5 game | Ej asked for every item; Should keeps the Must core untouched if something has to be cut. |
| G-18 | Skill tree shape | Six perks in three two-step branches (dig speed, ore luck, efficiency). One perk point per lifetime-blocks milestone (40, 120, 250, 450, 750, 1,200). The second perk in a branch needs the first | A small tree fits a 60 to 90 minute game; milestones land roughly every trip early on and slow down later. |
| G-19 | Quota numbers | Two tiers per ore, each +10% sell value (copper 60/200 down to crystal 12/40, fossil 10/30) instead of "mine 500" | 500 copper is more than a whole game mines; these are reachable in one playthrough. |
| G-20 | Relics | Three, one per layer 2 to 4, each next to ruins or alone in rock: Diamond Bit (+1 drill tier), Cooling Coil (heat immunity), Burst Drill (F clears 3×3, 25 s cooldown) | Each one unlocks a tool the player feels at once; one per layer gives a reason to explore sideways. |
| G-21 | Robot evolution | The pod sprite is rebuilt from upgrade levels: hull color and armor plates, side fuel tank, cargo box, thruster nozzles, drill head per tier, blue flame at top engine | Shows progress without new art files (D-06). |
| G-22 | Biomes | The six existing layers get their own rock, tunnel and background colors plus names on the layer banner; layer 5 is the Magma Belt | Keeps world rules unchanged while making depth readable. |
| G-23 | Heat | Layers 4 and 5 drain 2 and 4 hull per second with no invulnerability window; the Cooling Coil or the Heat Sink perk (halves it) counters it | Ej's "needs hull or cooling upgrades": a large hull survives, the coil removes it. |
| G-24 | Explosive gas and lava veins | Gas still damages, and now also blasts plain rock 3×3 around the pocket. Lava grows in short veins (up to 3 tiles) with the same total amount | More dangerous gas and readable lava lines without making the game harder overall. |
| G-25 | Secrets | Fossil veins in layers 0 to 2 (new ore, 90 each), 7×5 brick ruins in layers 1 to 4 with a chest inside (150 + 4 per metre), all seeded | Rewards side tunnels; seeded so a seed always has the same secrets. |
| G-26 | Consumables | Bought in a Gear tab, used with keys 1 to 4: Dynamite (60, ignores drill tier), Repair Kit (90, +50 hull), Fuel Can (60, +25 fuel), Teleporter (150, back to base keeping cargo). Burst Drill respects drill tier | Dynamite is the emergency way through; the teleporter keeps cargo so it is a rescue, not a penalty. |
| G-27 | Elevators | One buildable station per layer 2 to 5 (600 to 5,000), built with E in that layer, ridden from the base | "Every 500 m" doesn't fit a 400 m world; one per layer gives four checkpoints. |
| G-28 | Old saves | Save format v2; a v1 save keeps cash, upgrades and stats but its world is regenerated and the pod returns to the base | New tiles can't be added to a world already dug; a notice tells the player. |
| G-29 | Double ore chance | Seeded by tile position, not random | Same seed, same result (deterministic rules, TC rules in `05`). |
| G-30 | Wide Bit when digging sideways (Ej, 2026-12-14) | Clears only the block above the dug tile, never below | The floor under the pod stays, so side tunnels don't turn into pits. |
| G-31 | Repeated layer banner (Ej, 2026-12-14) | Banner and chime only the first time a layer is reached, stored as `flags.layerSeen` in the save. The HUD gets a layer line with a six-segment depth strip | Going from the shop into Topsoil every trip was noise. Old saves without the field work it out from max depth. |
| G-32 | Interface size options | Small 80%, Medium 100% (default), Large 125%, applied to the whole `#ui` layer with one CSS scale | Same idea as UI scale sliders in other games, three steps keep it simple. Small can go below the 16 px text floor (NFR-ACC-03); that is the player's choice. |
| G-33 | HUD behind the shop | Overlays ask the paused game scene to send a fresh HUD frame on every redraw | The game stays paused (no fuel or heat drain while shopping) but the numbers are live. |
| G-34 | Music | Two original themes written for the game, "Main Street" (F major, 112 bpm, swung pulse lead) and "Lamplight Lane" (G major, 92 bpm, triangle lead). Walking bass, off-beat chord stabs, light drums, all synthesized (no files). Each plays twice before "Both" switches. Default Both at 50% | Ej asked for cheerful small-town music in the style of classic 16-bit RPG towns. These are new tunes in that general style, not copies of any existing tracks. Synthesis keeps the no-asset, MIT-only licensing. |
| G-35 | Music style (Ej, 2026-12-14: "more like a mining anthem") | Replaced both themes: "Deep Shaft Anthem" (D minor, 126 bpm) and "Ore Rush" (A minor to C major, 104 bpm). Straight 4/4, kick on every beat, anvil clink on the off-beats, pumping octave bass, held power chords, lead doubled an octave down. Music volume raised to sit with the sound effects | A work-song feel: steady, heavy and heroic instead of bouncy. Still original and synthesized. Old "Main St" and "Lamplight" choices fall back to Both. |
| G-36 | How to add phone play | On-screen buttons that press the same key codes as the keyboard (`src/ui/touch.js`), so rules, menus and tests are shared. Shown automatically on touch screens; Settings → Touch controls: Auto, On, Off; `?touch=1` forces it | Smallest change that makes the whole game playable: one new file plus layout CSS. |
| G-37 | Interface size on small screens | The overlay now shrinks with the stage below 720 px tall (never below half size, never larger than designed), then the player's Small, Medium or Large applies | On a phone the 1280×720 layout would otherwise cover the whole screen. Desktop at 720 px or taller is unchanged. |
| G-38 | Install on a phone | `manifest.webmanifest` (fullscreen, landscape) so "Add to Home Screen" opens it like an app; portrait shows a "turn your phone" screen | Free, no app store, works from the GitHub Pages address. |
| G-39 | Hint buttons ignored clicks (Ej, 2026-12-14) | The hint card now takes pointer events; a test guards the CSS rule | The HUD layer is click-through so taps reach the game, and the hint card inherited that, so Got it and Turn off hints never received the click. |
| G-40 | Hint buttons still dead on the live site after the fix | `index.html` loaded `styles.css?v=1.0.0` and `main.js?v=1.0.0` for every release, so browsers and the Pages CDN (10 minute cache) kept the old stylesheet. The `?v=` now matches `package.json` (0.8.2) and a test makes them agree. The card also sets pointer-events inline, and <kbd>H</kbd> closes it | Each release now forces fresh files; the key gives a keyboard way out. Bump `package.json` and the two `?v=` values together on each release. |
| G-41 | Half-dug blocks (Ej, 2026-12-30) | Remember the share already dug per tile (not seconds), up to 64 tiles, saved with the game; a crack stays on each | A share stays right after a drill upgrade. 64 is far more than a player leaves behind and keeps saves small. |
| G-42 | Jump | Space jumps (7.2 m/s, about 1.3 m) only from the ground; thrust moved to Up and W only | Space is the usual jump key. 1.3 m clears a one-block step and lands under the fall-damage speed. A single jump can't replace thrust for climbing shafts, so fuel still matters. |
| G-43 | Light and darkness (Ej: "like Minecraft") | Light levels 0 to 15 per tile: sky light straight down open columns then minus 1 per tile; lava 11; solid tiles show face light from open neighbors; smooth blend between tiles; ambient floor by depth; pod glow plus a flashlight cone (L), on by default, free | Same rules players know from Minecraft, so openings, tunnel length and width all behave as expected. The glow keeps the pod visible in pitch dark; the floor keeps the top layers readable. Light is recomputed only when a tile changes (about 5 ms). |
| G-44 | Fossil spread | Veins per layer 1, 2, 3, 4, 5, 6 instead of 3 in the top three layers; fossils use their own random stream | Rare near the surface, common deep, as asked. A separate stream keeps ruins and relics where they were for existing saves. |
| G-45 | Fuel canister refill | 10 to 20% of the tank, rolled from the tile position; share of tiles 0.1% in Topsoil up to 0.75% in The Core | "Random" to the player but the same for a seed (TC rule on deterministic rules). A canister is a lifeline deep down, rare near the shop. |
| G-46 | Lamp shape (Ej, 2026-12-30: "a circle around the player") | Replaced the flashlight cone with a circle. Light passes into rock at 70% strength instead of stopping | A lamp fully blocked by rock would only light the tunnel, never a circle. The dimmer rock still shows where the open space is, and ore near the tunnel becomes visible. |
| G-47 | Lamp upgrades | A sixth shop track, five tiers: reach 5.5 to 11 blocks and strength 80% to 100%, for 120, 500, 1,800 and 6,500. Older saves load at tier 1 | Each tier raises both, so every purchase is visible at once. It costs less than the other tracks because it helps you see, not earn directly. |
| G-48 | Themes too alike (Ej, 2026-12-30) | "Deep Shaft Anthem" keeps its tune, slowed from 126 to 108 bpm. "Ore Rush" is a new tune: G major at 168 bpm, boom-chuck bass, banjo-style rolls, train-beat snare, plucked lead with no octave double | Before, both shared drums, bass, chords and lead doubling, and both were minor. Now one is a heavy work song and the other a mine-cart run. |
| G-49 | Light edges looked blocky | The darkness texture sets its smooth filter after every upload | The engine resets it to hard pixel edges on each upload, so the soft blend from G-43 never showed. |
| G-50 | Music without Both (Ej, 2026-12-30) | Choices are Anthem, Ore Rush and Off; the default, and what a stored "Both" becomes, is Anthem | One theme repeats until the player changes it. |
| G-51 | Pod color (Ej, 2026-12-30) | Eight fixed colors, picked on a screen between New Game and the first dig; a Paint tab in the shop repaints for 1,000. The body used to change color with the hull tier; it now keeps the player's color, and hull tiers show as rivets, a plate band, gold trim, then a gold roof | A color you paid for shouldn't vanish on the next hull upgrade. Fixed colors all read well in the dark. Saves from before this load in purple. |
| G-52 | Replace-save warning | Asked when you press Start digging, not when you press New Game. Only the newest dialog answers the keyboard | You can look at colors and go back without a warning. Before, the menu behind a dialog also reacted to arrows and Esc. |
