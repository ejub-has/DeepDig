# Deep Dig

**Single-player 2D mining game for the browser: dig down, collect ore, get back before the fuel runs out, upgrade, go deeper, recover the Core Shard.**

| | |
|:--|:--|
| **Status** | 🔄 v0.9.0: game complete plus expansions (perks, relics, gadgets, elevators, biomes, music, interface size, light and darkness, fuel canisters), playable on phones. M6 release checks partly done |
| **Stack** | JavaScript modules, Phaser 4.3.0 (vendored), no build step |
| **Tests** | `npm test`: 65 automated checks on world generation, movement, digging, economy, hazards, progression, gadgets and saving |
| **License** | MIT (`LICENSE`); assets in `CREDITS.md` |

## Play it

**Online:** https://ejub-has.github.io/DeepDig/ (free GitHub Pages hosting; see [Hosting](#hosting-on-github-pages) to turn it on or off).

### On a phone or tablet

Open the same address and turn the phone sideways. Touch buttons appear on their own: ◀ ▼ ▶ on the left to move and dig, ▲ to thrust, **JUMP** to jump, **LAMP** for the flashlight, **E** for the shop or elevator, **II** to pause. Tap an item slot at the top to use it, and hold the rescue card when out of fuel. To get it full screen like an app, use **Add to Home Screen** (Safari share menu, or the Chrome menu). Touch controls can be forced on or off in Settings.

## Run it locally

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
| Thrust up (uses fuel) | <kbd>↑</kbd> or <kbd>W</kbd> |
| Jump (free, one at a time) | <kbd>Space</kbd> |
| Flashlight on/off | <kbd>L</kbd> |
| Open shop (at the base) or elevator | <kbd>E</kbd> or <kbd>Enter</kbd> |
| Use Dynamite, Repair Kit, Fuel Can, Teleporter | <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd> |
| Burst Drill (relic) | <kbd>F</kbd> |
| Pause (Settings has music, volume and interface size) | <kbd>Esc</kbd> or <kbd>P</kbd> |
| Emergency rescue (empty tank) | hold <kbd>R</kbd> for 3 s |
| Close a hint (or click Got it / Turn off hints) | <kbd>H</kbd> |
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
| M0 | Layout, pinned framework, raw loop | ✅ |
| M1 | Tile world, movement, collision, camera | ✅ |
| M2 | Seeded world, digging, fuel, HUD | ✅ |
| M3 | Shop, rescue, destruction, low-fuel warnings | ✅ |
| M4 | Six layers, lava, gas, caves, Core Shard ending | ✅ boulders cut (G-11) |
| M5 | Save and load, menus, settings, sound, hints, stats, credits | ✅ |
| M6 | Playtests, browser matrix, public URL, v1.0 tag | 🔄 public URL on GitHub Pages; playtests and browser matrix still need people |

Decisions behind all of this are in [`docs/decisions.md`](docs/decisions.md).

## Hosting on GitHub Pages

The game is a plain static site (no build step), so GitHub Pages hosts it **for free** from this public repository. `.nojekyll` makes Pages serve every file as is.

**Live address:** https://ejub-has.github.io/DeepDig/

### Turn it on
1. Open the repository's **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Pick branch **`main`** and folder **`/ (root)`**, then **Save**.
4. Wait about a minute; the address above appears at the top of the Pages screen.

Every push or merge to `main` republishes the site automatically.

### Take it down
1. Open **Settings → Pages**.
2. Click **Unpublish site** (or set **Source** back to **None**).

The site goes offline within a few minutes. Your code, history and saves on this repository are untouched, and you can turn it back on at any time with the steps above.

> [!NOTE]
> Free Pages hosting needs the repository to stay **public**. Making it private on a free plan turns the site off.

Players' progress lives in their own browser (localStorage), so taking the site down and back up doesn't erase anyone's save on the same address.
