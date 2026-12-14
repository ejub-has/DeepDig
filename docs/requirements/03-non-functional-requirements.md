# 03 - Non-Functional Requirements

**How well the game must work: 38 quality requirements in 9 categories, each with a verification method.**

> [!NOTE]
> Priorities: M = Must, S = Should, C = Could. Targets use the reference machine defined in NFR-PERF-01.

## At a glance

| Category | Must | Should | Total |
|:---------|-----:|-------:|------:|
| [PERF - Performance and timing](#perf---performance-and-timing) | 5 | 1 | 6 |
| [COMP - Compatibility](#comp---compatibility) | 2 | 1 | 3 |
| [ACC - Accessibility and usability](#acc---accessibility-and-usability) | 5 | 1 | 6 |
| [SEC - Security and privacy](#sec---security-and-privacy) | 4 | 1 | 5 |
| [MNT - Maintainability](#mnt---maintainability) | 4 | 2 | 6 |
| [REL - Reliability](#rel---reliability) | 3 | 1 | 4 |
| [TST - Testability](#tst---testability) | 1 | 2 | 3 |
| [HOST - Hosting and deployment](#host---hosting-and-deployment) | 2 | 1 | 3 |
| [LIC - Licensing and credits](#lic---licensing-and-credits) | 2 | 0 | 2 |
| **Total** | **28** | **10** | **38** |

**Key numeric targets**

| Target | Value | Source |
|:-------|------:|:-------|
| Sustained frame rate | 60 fps | NFR-PERF-01 |
| Longest single frame | 50 ms | NFR-PERF-01 |
| Elapsed-time cap per frame | 50 ms | NFR-PERF-03 |
| Memory growth over 30 minutes | under 5 % | NFR-PERF-04 |
| First load transfer | under 5 MB | NFR-PERF-05 |
| Time to playable title screen | 3 s | NFR-PERF-05 |
| Save duration | under 50 ms | NFR-PERF-06 |
| Minimum text height at 1080p | 16 px | NFR-ACC-03 |
| Minimum contrast ratio | 4.5 to 1 | NFR-ACC-03 |
| Maximum flash rate | 3 per second | NFR-ACC-04 |

---

## PERF - Performance and timing

| ID | Pri | Requirement | Verification |
|----|:---:|-------------|--------------|
| NFR-PERF-01 | M | Reference machine: a laptop with integrated graphics, 8 GB memory, current Chrome, Edge, or Firefox. The game shall sustain 60 frames per second during normal play, and no single frame shall take longer than 50 milliseconds. | Debug overlay (FR-DBG-01) and the browser performance profiler over a 5-minute dig |
| NFR-PERF-02 | M | All gameplay rates (movement, fuel use, dig time, damage per second) shall be defined per second and scaled by elapsed time. Behavior shall be the same at 30, 60, and 144 frames per second. | Pod covers the same distance in 5 seconds at each rate, within 2 percent |
| NFR-PERF-03 | M | Elapsed time per frame shall be capped at 50 milliseconds so that a stalled tab or slow frame cannot cause tunneling through tiles or a huge fuel jump. | Pause the tab for 10 seconds with the game open; no state jump after returning |
| NFR-PERF-04 | M | Only tiles near the camera shall be drawn. Memory shall stay stable (no growth over 5 percent) during a 30-minute session. | Browser memory graph |
| NFR-PERF-05 | M | First load shall transfer under 5 MB and show a playable title screen within 3 seconds on a typical broadband connection. | Network panel, cache disabled |
| NFR-PERF-06 | S | Saving shall take under 50 milliseconds and shall not cause a visible stutter. | Timing log |

## COMP - Compatibility

| ID | Pri | Requirement | Verification |
|----|:---:|-------------|--------------|
| NFR-COMP-01 | M | Supported: the latest two major versions of Chrome, Edge, Firefox, and Safari on desktop. | Full smoke test on each |
| NFR-COMP-02 | M | The game shall scale to the window while keeping its aspect ratio, from 1280 by 720 to 2560 by 1440, with no distortion. | Resize test |
| NFR-COMP-03 | S | If WebGL is unavailable the game shall fall back to Canvas rendering or show a clear message. | Disable hardware acceleration and reload |

## ACC - Accessibility and usability

| ID | Pri | Requirement | Verification |
|----|:---:|-------------|--------------|
| NFR-ACC-01 | M | The game shall be fully playable with the keyboard alone. | Play start to ending without a mouse |
| NFR-ACC-02 | M | Ores and hazards shall be distinguishable by shape or pattern as well as by color (markers in `04` section 3). | Grayscale screenshot test: every ore and hazard is identifiable |
| NFR-ACC-03 | M | Text shall be at least 16 pixels high at 1080p and shall have a contrast ratio of at least 4.5 to 1 against its background. | Contrast checker on HUD and shop screens |
| NFR-ACC-04 | M | No effect shall flash more than 3 times per second. | Review of damage, lava, and alarm effects |
| NFR-ACC-05 | S | Screen shake and strong flashes shall be switchable off (FR-UI-05). | Setting works |
| NFR-ACC-06 | M | Sound shall never be the only way to receive important information. | Play muted; every warning is also visual |

## SEC - Security and privacy

| ID | Pri | Requirement | Verification |
|----|:---:|-------------|--------------|
| NFR-SEC-01 | M | The game shall collect no personal data, use no cookies, and send no network requests at runtime other than loading its own files. | Network panel shows only same-origin requests |
| NFR-SEC-02 | M | The only third-party code shall be the game framework, stored as a pinned copy inside the repository (see TC-02 and D-03). | Repository review; no external script tags |
| NFR-SEC-03 | S | The page shall declare a Content Security Policy through a meta tag restricting scripts, images, and audio to the same origin. | Console shows no policy violations in normal play |
| NFR-SEC-04 | M | Data read from browser storage shall be validated before use (types, ranges, size). Invalid data shall be rejected, never executed or trusted. | Hand-edit save values to invalid ones; game rejects them |
| NFR-SEC-05 | M | The repository shall contain no secrets, personal data, or private paths. | Review before the first public push |

## MNT - Maintainability

| ID | Pri | Requirement | Verification |
|----|:---:|-------------|--------------|
| NFR-MNT-01 | M | Source files shall follow the layout in `05` section 4, with no file over about 300 lines. | File length review at each milestone |
| NFR-MNT-02 | M | Game rules (world generation, economy math, save validation) shall be plain functions that do not depend on the framework, so they can be tested alone. | These modules import nothing from the framework |
| NFR-MNT-03 | M | All tunable numbers shall live in data files (`04`, TC-09). | Search the logic code for numeric literals other than 0, 1, and 2 |
| NFR-MNT-04 | M | Comments shall explain why, not only what, and each source file shall begin with a short statement of its job. | Review |
| NFR-MNT-05 | S | Public functions shall have short JSDoc comments naming parameters and return values. | Review |
| NFR-MNT-06 | S | Each milestone shall end with a Git tag (for example `v0.3-vertical-slice`) and a short changelog entry. | Tags exist |

## REL - Reliability

| ID | Pri | Requirement | Verification |
|----|:---:|-------------|--------------|
| NFR-REL-01 | M | No crash or soft-lock shall occur in a 60-minute test session (SC-05). | Playtest log |
| NFR-REL-02 | M | If browser storage is full, disabled, or cleared, the game shall still run, warn that progress cannot be saved, and never lose the current session. | Test in a private window with storage blocked |
| NFR-REL-03 | M | Save format changes shall be handled by a version number and a migration step, or by a clear "save no longer supported" message. | Load a saved version-1 file in a later build |
| NFR-REL-04 | S | Uncaught errors shall be logged to the console with a readable message and shall not leave the game frozen on a blank screen. | Throw a deliberate error |

## TST - Testability

| ID | Pri | Requirement | Verification |
|----|:---:|-------------|--------------|
| NFR-TST-01 | M | A written manual test checklist shall exist for every Must requirement (built from the acceptance criteria in `02`). | Checklist file in the repository |
| NFR-TST-02 | S | World generation, economy math, and save validation shall have automated tests runnable from the command line. | Tests pass; at least one test per function |
| NFR-TST-03 | S | A fixed seed shall allow any bug report to be reproduced. | Same seed gives the same world and ores |

## HOST - Hosting and deployment

| ID | Pri | Requirement | Verification |
|----|:---:|-------------|--------------|
| NFR-HOST-01 | M | The game shall be served as static files from GitHub Pages over HTTPS. | Live URL loads |
| NFR-HOST-02 | M | Deployment shall be a single push to the main branch with no manual steps beyond that. | Push, wait, reload |
| NFR-HOST-03 | S | Script and asset URLs shall carry a version value so returning players do not run stale files after an update. | Update a file; a returning browser loads the new one |

## LIC - Licensing and credits

| ID | Pri | Requirement | Verification |
|----|:---:|-------------|--------------|
| NFR-LIC-01 | M | All art, sound, and fonts shall be original or under a license that allows free use and redistribution without paying (for example public-domain or CC0 dedications). No copyrighted game assets and no assets from another game. | Every asset appears in `CREDITS.md` with author, source, and license |
| NFR-LIC-02 | M | The repository shall declare a license for the code (recommended: MIT). | `LICENSE` file present |
