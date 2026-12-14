# Tuning log

**Balance changes and pacing checks, as described in `requirements/04-game-balance-data.md` section 10.**

> [!NOTE]
> All values are still the starting values from `04`. No playtest with a stopwatch has happened yet, so the pacing targets below are estimates from the numbers, not measurements.

## Session 0: starting values, 2026-12-14

**Changes:** none. Every number in `src/data/` matches `04` exactly.

| Target | Estimate from the numbers | Status |
|--------|---------------------------|:------:|
| PT-01 first sell within 3 min | A 40-fuel tank digs about 38 m of shaft and back; top 20 m hold 6% copper, so 8 cargo slots fill in about 1 to 2 minutes | ⏳ likely met, measure |
| PT-02 first upgrade within 8 min | About 80 to 110 coins per early trip; cheapest upgrade is 150 | ⏳ likely met, measure |
| PT-03 layer 3 in 20 to 30 min | Needs drill tier 2 (250) for stone and roughly 115+ fuel for a 110 m round trip, so fuel tier 3 or 4 (750 to 2,950 total) | ⏳ measure; the most likely gap |
| PT-04 trips of 2 to 5 min | Tank size drives trip length | ⏳ measure |
| PT-05 ending in 60 to 90 min | Earlier shafts make the descent free (falling costs no fuel), so the last trip only pays for new depth | ⏳ measure |
| PT-06 never stuck | Rescue (tested at 80 m with 0 fuel) plus free base fuel when broke (G-03) | ✅ covered by automated tests |

**Next session:** play seed `?seed=12345` from a new game with a stopwatch, note each PT time here, then change at most two numbers.

**v0.6.0 note:** the expansion adds money (chests, fossils, quota buffs) and spending (items, elevators, perks don't cost cash). Elevators shorten late trips, so PT-05 may now run under 60 minutes. Measure before changing prices.
