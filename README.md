# Deep Dig

**Single-player 2D mining game for the browser: dig down, collect ore, get back before the fuel runs out, upgrade, go deeper, recover the Core Shard.**

| | |
|:--|:--|
| **Status** | 🔄 v0.6.0: game complete plus expansion v1.1 (perks, relics, gadgets, elevators, biomes). M6 release checks partly done |
| **Stack** | JavaScript modules, Phaser 4.3.0 (vendored), no build step |
| **Tests** | `npm test`: 51 automated checks on world generation, movement, digging, economy, hazards, progression, gadgets and saving |
| **License** | MIT (`LICENSE`); assets in `CREDITS.md` |

## Run it

> [!WARNING]
> Opening `index.html` straight from disk does not work: browsers block module imports from `file:` addresses (TC-04). Use a local server.

```bash
python -m http.server 8000     # in this folder
# then open http://localhost:8000
```

Useful URL options: `?seed=12345` for a fixed world, `?debug=1` for the debug overlay (also F3).

## Controls

| Action | Keys |
|--------|------|
| Move, dig sideways | <kbd>←</kbd> <kbd>→</kbd> or <kbd>A</kbd> <kbd>D</kbd> |
| Dig down | <kbd>↓</kbd> or <kbd>S</kbd> |
| Thrust up (uses fuel) | <kbd>↑</kbd>, <kbd>W</kbd> or <kbd>Space</kbd> |
| Open shop (at the base) or elevator | <kbd>E</kbd> or <kbd>Enter</kbd> |
| Use Dynamite, Repair Kit, Fuel Can, Teleporter | <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd> |
| Burst Drill (relic) | <kbd>F</kbd> |
| Pause | <kbd>Esc</kbd> or <kbd>P</kbd> |
| Emergency rescue (empty tank) | hold <kbd>R</kbd> for 3 s |
| Debug overlay | <kbd>F3</kbd> |

## How it fits together

```mermaid
flowchart LR
    subgraph Input
        K["systems/input.js<br/>held keys"]
    end
    subgraph Rules["Rules: plain JS, no Phaser"]
        SIM["systems/sim.js<br/>240 Hz step"] --> PH["physics.js"]
        SIM --> MI["mining.js"]
        SIM --> HZ["hazards.js"]
        SIM --> EC["economy.js"]
    end
    subgraph State
        GS["GameState"]
        WA[("World array<br/>Uint8Array 64×410")]
    end
    subgraph View["Presentation: Phaser scenes"]
        GAME["scenes/game.js<br/>tiles, pod, effects"]
        HUD["scenes/hud.js<br/>HTML overlay"]
    end
    K --> SIM
    SIM --> GS
    SIM --> WA
    SIM -- events --> GAME
    GAME -- events --> HUD
    GS --> GAME
    WA --> GAME
```

| Folder | Job |
|--------|-----|
| `src/data/` | Every tunable number from `docs/requirements/04` (tiles, ores, layers, pod, upgrades, prices, hazards) |
| `src/systems/` | Rules and state: world generation, movement, digging, economy, hazards, save, settings, input, sound |
| `src/scenes/` | Boot, Title, Game, Hud, Shop, Pause, Ending |
| `src/ui/` | Art drawn in code, pod view, particles, HTML overlay helpers |
| `tests/` | Node tests for the rules (`node --test`) |
| `docs/` | Requirements, decisions, test checklist, tuning log |
| `sandbox/` | M0 exercise: a square moving at 200 px/s without a framework |

## Milestones

| Milestone | Result | Status |
|:---------:|--------|:------:|
| M0 | Layout, pinned framework, raw loop | ✅ (no live URL yet, see G-12) |
| M1 | Tile world, movement, collision, camera | ✅ |
| M2 | Seeded world, digging, fuel, HUD | ✅ |
| M3 | Shop, rescue, destruction, low-fuel warnings | ✅ |
| M4 | Six layers, lava, gas, caves, Core Shard ending | ✅ boulders cut (G-11) |
| M5 | Save and load, menus, settings, sound, hints, stats, credits | ✅ |
| M6 | Playtests, browser matrix, public URL, v1.0 tag | ⏳ needs people and a repository |

Decisions behind all of this are in [`docs/decisions.md`](docs/decisions.md).

## Deploy

Push this folder to a GitHub repository, then turn on **Settings → Pages → Deploy from branch → `main` / root**. No build step; `.nojekyll` makes Pages serve every file as is.
