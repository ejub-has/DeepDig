# 07 - Open Decisions and Risks

**Ten decisions that need your answer (each has a recommended default) and twelve risks with mitigations and early warnings.**

## Contents

1. [How to answer](#1-how-to-answer)
2. [Open decisions](#2-open-decisions)
3. [Risks](#3-risks)
4. [Decision log](#4-decision-log)

---

## 1. How to answer

> [!IMPORTANT]
> Reply with the decision ID and your choice, for example "D-02: Phaser 4, D-03: vendored". Any decision you do not answer keeps the recommended default, and this file records the date the default took effect (before M1 starts).

## 2. Open decisions

**When each decision is needed**

```mermaid
flowchart LR
    M0["M0<br/>D-02 framework version<br/>D-03 framework delivery<br/>D-10 language"] --> M1["M1<br/>D-04 collision"]
    M1 --> M2["M2<br/>D-09 world size"]
    M2 --> M3["M3<br/>D-07 destruction penalty"]
    M3 --> M4["M4<br/>D-05 how the game ends"]
    M4 --> M5["M5<br/>D-06 art approach"]
    M5 --> M6["M6<br/>D-01 title and repo name<br/>D-08 mobile and touch"]
```

| ID | Decision | Options | Recommendation | Why | Needed by |
|----|----------|---------|:--------------:|-----|:---------:|
| D-01 | Working title and repository name | (a) keep "Deep Dig" and a repo called `deep-dig`; (b) choose another name now; (c) use a temporary name and decide before release | (c) | The name matters only at release; avoid a clash with existing games by checking before M6 | M6 |
| D-02 | Framework version | (a) Phaser 4.x (current release line); (b) Phaser 3.x (older line with more existing tutorials) | (a) | It is the line the official site now documents, and starting on it avoids a later upgrade. Fallback: if M0 shows blocking problems with tutorials or examples, switch to 3.x before M1; no game code exists yet at that point | M0 |
| D-03 | How the framework file is delivered | (a) copy stored in the repository (`vendor/`); (b) CDN link with an integrity hash; (c) plain CDN link | (a) | No runtime dependency on a third party, reproducible builds, and it supports NFR-SEC-01 and NFR-SEC-02. Check the file size against NFR-PERF-05 when you pin it | M0 |
| D-04 | Collision approach | (a) framework physics with a tile layer; (b) own grid collision written from scratch | (a) | Fewer bugs for a first project, and the world array remains the source of truth (TC-06, TC-13). Option (b) teaches more but may cost 5 to 10 extra hours in M1 | M1 |
| D-05 | How the game ends | (a) fixed depth goal: recover the Core Shard, then optionally continue; (b) endless; (c) both, with endless as a later mode | (a) | A finite goal makes the game finishable (design pillar 4) and testable (PT-05) | M4 |
| D-06 | Art approach | (a) colored rectangles until M5, then a CC0 or original tileset; (b) hand-drawn pixel art from the start; (c) pay for an asset pack | (a) | Keeps M1 to M4 focused on mechanics; free assets satisfy NFR-LIC-01 | M5 |
| D-07 | Penalty for destruction | (a) lose cargo and 10 percent of cash; (b) lose cargo only; (c) lose all cash | (a) | Meaningful but not punishing; consistent with FR-ECO-07 and `04` section 7 | M3 |
| D-08 | Mobile and touch | (a) out of scope for v1; (b) include touch controls in v1 | (b), chosen 2026-12-14 | Ej asked for phone play. Touch buttons press the same keys as the keyboard, so the effort stayed small (G-36) | ✅ |
| D-09 | World size | (a) 64 by 410 tiles; (b) larger; (c) smaller | (a) | About 26,000 tiles gives a 60 to 90 minute run (PT-05), a few kilobytes per save, and no performance concern | M2 |
| D-10 | Language | (a) JavaScript now, TypeScript later if wanted; (b) TypeScript from the start | (a) | TypeScript needs a build step (conflicts with TC-03) and adds learning load in the first weeks | M0 |

## 3. Risks

**Likelihood and impact at a glance**

| Likelihood ↓ / Impact → | Low | Medium | High |
|:--|:--|:--|:--|
| **High** | | R-01, R-12 | |
| **Medium** | R-10 | R-02, R-05, R-06 | ⚠️ R-03, R-04, R-08 |
| **Low** | | R-07, R-09, R-11 | |

| ID | Risk | Likelihood | Impact | Mitigation | Early warning |
|----|------|:---------:|:------:|------------|---------------|
| R-01 | Scope creep from new ideas | High | Medium | MoSCoW priorities and the cut line (`06` section 2); new ideas go to a backlog list, not into the current milestone | A Could item appears in a commit |
| R-02 | Learning curve slows early milestones | Medium | Medium | Theory-first sessions; M0 time-boxed; ask for help early; keep M1 small | M0 or M1 exceeds estimate by more than 50 percent |
| R-03 | Collision bugs (jitter, tunneling, stuck in walls) | Medium | High | Time cap (NFR-PERF-03), per-second rates, test at 30 and 144 frames per second, use fixed test world | Pod stutters or passes through tiles in M1 |
| R-04 | Soft-lock (player cannot progress) | Medium | High | FR-ECO-06 and FR-ECO-07, pacing target PT-06, deliberate tests with zero fuel | Any playtester gets stuck |
| R-05 | Framework version has fewer tutorials than the older line | Medium | Medium | Fallback in D-02; rely on the official docs and examples; prove it in M0 | M0 tutorial fails or examples do not run |
| R-06 | Balance takes longer than expected | Medium | Medium | Data-driven numbers, tuning log, fixed seed, change two numbers at a time (`04` section 10) | Pacing targets missed after two tuning sessions |
| R-07 | Save format drift breaks old saves | Low | Medium | Version number and validation (FR-SAV-04, NFR-REL-03); decide format before M5 | A code change edits the save fields |
| R-08 | Available hours drop, for example when graduate coursework begins in Spring 2027 | Medium | High | Re-estimate after M1 and again before M4; the cut line; ship the vertical slice as an intermediate milestone | Two weeks in a row under 8 hours |
| R-09 | Asset licensing problems | Low | Medium | Only original or CC0 assets; record each in `CREDITS.md` as it is added (NFR-LIC-01) | An asset is added without a credits entry |
| R-10 | Browser storage cleared or blocked loses progress | Medium | Low | Warning when storage is unavailable (NFR-REL-02); save export as a Could item (FR-SAV-06) | Players report lost saves |
| R-11 | Performance problems on low-end machines | Low | Medium | Draw only visible tiles (NFR-PERF-04); keep one tile layer; profile at M2 and M5 | Frame time above 20 milliseconds on the reference machine |
| R-12 | Estimates are wrong for a first-time web developer | High | Medium | The estimates carry an explicit range; recalibrate after M1 using real hours | Actual hours exceed 1.5 times the estimate |

## 4. Decision log

| Date | Decision | Choice | Notes |
|------|----------|--------|-------|
| 2026-12-14 | All | ⏳ Pending | Draft v0.1 issued |
| 2026-12-14 | D-01, D-02, D-03, D-05, D-07, D-08, D-09, D-10 | ✅ Recommended default | Owner asked for no further input; defaults took effect before M1. D-02 pinned to Phaser 4.3.0 |
| 2026-12-14 | D-04 | ⚠️ (b) own grid collision | Keeps collision testable without the framework (NFR-MNT-02). Reasons in `app/docs/decisions.md` |
| 2026-12-14 | D-06 | ⚠️ Original art drawn in code | No asset licensing risk; differs from TC-18 PNG files. Reasons in `app/docs/decisions.md` |
