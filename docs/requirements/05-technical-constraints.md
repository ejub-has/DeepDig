# 05 - Technical Constraints

**How the game is built: stack, architecture rules, save format, and file layout.**

These are rules the implementation must follow. They are decisions about how the game is built, not about what it does. Items marked "(decision)" depend on `07`.

## Contents

1. [Constraints](#1-constraints)
2. [Architecture rules](#2-architecture-rules)
3. [Save format (outline)](#3-save-format-outline)
4. [File layout](#4-file-layout)
5. [Development workflow](#5-development-workflow)
6. [Browser features relied on](#6-browser-features-relied-on)

---

## 1. Constraints

| ID | Constraint |
|----|------------|
| TC-01 | Language: JavaScript (ECMAScript 2022 modules). TypeScript is not used in v1 (decision D-10). |
| TC-02 | Game framework: Phaser, a single pinned version stored in the repository under `vendor/` (decisions D-02 and D-03). As of 2026-12-14 the framework's download page lists version 4.3.0, released 2026-12-10, as the latest release. Confirm the exact version and file URL at the start of M0 before copying the file. |
| TC-03 | No build step in v1: no bundler, no package install needed to run the game. The game runs from static files. |
| TC-04 | Local development uses a static file server, for example `python -m http.server 8000` in the repository root. Opening `index.html` directly from disk is not supported, because browsers block module imports from `file:` addresses. |
| TC-05 | Rendering: Phaser automatic renderer (WebGL with Canvas fallback), pixel-art settings on (no smoothing), logical resolution 960 by 540 scaled to fit the window. |
| TC-06 | The world shall be stored in a plain data structure (one typed array of tile IDs, row-major, length columns times rows) that does not depend on Phaser. The on-screen tile layer is only a view of this array and shall be updated from it when tiles change. |
| TC-07 | Time: every gameplay update shall use elapsed seconds, capped at 0.05 (NFR-PERF-02 and NFR-PERF-03). No gameplay logic shall depend on frame count. |
| TC-08 | Scenes: Boot (loading), Title, Game, Hud (overlay), Shop (overlay), Pause (overlay). Overlays run on top of the Game scene, which is paused, not destroyed, while they are open. |
| TC-09 | Data-driven: tile types, ores, layers, upgrades, prices, and hazard values live in files under `src/data/`, exactly as defined in `04`. Logic reads these files and contains no tuning constants. |
| TC-10 | State: one `GameState` object holds everything that must be saved (see section 3). It contains plain values only, never framework objects, so it converts to and from JSON without special handling. |
| TC-11 | Events: scenes communicate state changes through the framework's event emitter (for example `cash-changed`, `cargo-changed`, `layer-entered`). The HUD listens to events and never reads game objects directly. |
| TC-12 | Randomness: world generation uses a seeded generator (for example mulberry32). The default random function is allowed only for visual effects that do not affect gameplay. |
| TC-13 | Collision: decision D-04. Whichever approach is chosen, the world array (TC-06) remains the single source of truth for which tiles are solid. |
| TC-14 | Storage: browser local storage under keys prefixed `deepdig.` (`deepdig.save.v1`, `deepdig.settings.v1`, `deepdig.save.backup`). All reads are validated (NFR-SEC-04) and all access is wrapped so a failure cannot crash the game (NFR-REL-02). |
| TC-15 | Page visibility: the game listens for the browser's visibility and blur events and pauses (FR-UI-04). |
| TC-16 | Audio: files provided in two formats (OGG and MP3). Playback begins after the first user input. |
| TC-17 | Dependencies: the framework only. No other libraries in v1. |
| TC-18 | Assets: PNG images; one tileset image of 32 by 32 tiles; sprite sheets for the pod and effects; file names in lowercase with hyphens. |
| TC-19 | Version control: Git, one repository, `main` is always deployable, work happens on short-lived branches named after the requirement. |
| TC-20 | Deployment: GitHub Pages from the `main` branch root (NFR-HOST-01 and NFR-HOST-02). |

> [!WARNING]
> TC-04: opening `index.html` directly from disk is not supported, because browsers block module imports from `file:` addresses. Always use a local static file server.

## 2. Architecture rules

```mermaid
flowchart LR
    subgraph Input
        K["Held-key state"]
    end
    subgraph Update
        U["Update step"] --> RL["Rules<br/>plain functions, no Phaser"]
    end
    subgraph State
        GS["GameState"]
        WA[("World array")]
    end
    subgraph Presentation
        EV["Events"] --> HUD["HUD"]
        RN["Render step<br/>Phaser scenes and sprites"]
    end
    K --> U
    RL --> GS
    RL --> WA
    U --> EV
    GS --> RN
    WA --> RN
```

1. **Separate three things.** Rules (plain functions on plain data), state (`GameState` and the world array), and presentation (Phaser scenes and sprites). Rules never import Phaser. Presentation never decides outcomes.
2. **One direction of flow.** Input is recorded as held-key state; the update step reads it, calls rules, changes state, and emits events; the render step and the HUD show the state.
3. **One place for each fact.** The world array decides which tiles exist. `GameState` decides what the player owns. Sprites mirror them and are never the record.
4. **Data over code.** If a number could be changed by playtesting, it belongs in `src/data/`.
5. **Small modules.** Each file has one job stated in its first comment (NFR-MNT-04).

**Scenes (TC-08)**

```mermaid
flowchart LR
    Boot --> Title --> Game
    Game -.->|"overlay, Game paused"| Hud
    Game -.->|"overlay, Game paused"| Shop
    Game -.->|"overlay, Game paused"| Pause
```

## 3. Save format (outline)

`deepdig.save.v1` stores one JSON object:

| Field | Content |
|-------|---------|
| `version` | Integer, 1 for this format |
| `savedAt` | Timestamp |
| `seed` | World seed |
| `changes` | Tiles that differ from the generated world, as a compact list or bitset (a world is 26,240 tiles, so this stays a few kilobytes) |
| `pod` | Position, fuel, hull, cargo counts by ore |
| `cash` | Whole number |
| `upgrades` | Tier per track |
| `stats` | Max depth, cash earned, ore mined, time played, rescues, destructions |
| `flags` | Hints shown, ending reached |

> [!IMPORTANT]
> **Validation rules:** every field present, numbers within defined ranges, tier values 1 to 5, cargo not above capacity, position inside the world. On failure follow FR-SAV-04.

## 4. File layout

```text
/                      repository root, served as the site
  index.html           page shell, loads the framework and src/main.js
  README.md            what the game is, how to run it, controls, credits link
  LICENSE              code license (NFR-LIC-02)
  CREDITS.md           every asset: author, source, license (NFR-LIC-01)
  vendor/
    phaser.min.js      pinned framework copy, version noted in vendor/VERSION.txt
  src/
    main.js            creates the game, registers scenes
    config.js          constants not subject to tuning (resolution, key names)
    scenes/            boot.js, title.js, game.js, hud.js, shop.js, pause.js
    systems/           worldgen.js, mining.js, economy.js, save.js, input.js
    data/              tiles.js, ores.js, layers.js, upgrades.js, prices.js
  assets/
    images/            tileset.png, pod.png, effects.png
    audio/             sfx and music, OGG and MP3
  docs/
    requirements/      these files
    tuning-log.md      balance changes (04 section 10)
    test-checklist.md  manual tests built from 02 (NFR-TST-01)
  tests/               automated tests for systems/ (NFR-TST-02, Should)
```

## 5. Development workflow

```mermaid
flowchart LR
    A["Start local server<br/>console visible"] --> B["One small change"]
    B --> C["Test it"]
    C --> B
    C --> D["Commit with<br/>requirement ID"]
    D --> E{"Game loads and<br/>milestone checks pass?"}
    E -- Yes --> F["Push to main"]
    E -- No --> B
    F --> G(["Tag milestone"])
```

1. Start the local server (TC-04), open the page, and keep the browser developer console visible while working.
2. Make one small change at a time and test it before the next.
3. Commit at the end of each working session with the requirement ID in the message.
4. Push to `main` only when the game still loads and the current milestone's earlier checks still pass.
5. Tag each milestone (NFR-MNT-06).

## 6. Browser features relied on

| Feature | Used through |
|:--------|:-------------|
| Animation-frame scheduling | the framework |
| local storage | |
| the Web Audio system | the framework |
| the Page Visibility events | |
| ES modules | |
| typed arrays | |

All are available in the browsers listed in NFR-COMP-01.
