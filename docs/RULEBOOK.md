# RULEBOOK — the only domain doc open during the 40 minutes

**Source:** compiled from [TRAINING_DOMAIN_RESEARCH.md](TRAINING_DOMAIN_RESEARCH.md) (Q1–Q22).
**Status labels:** `[confirmed]` primary source · `[cited]` consistent secondary ·
`[CONVENTION]` practice, not evidence — must be labelled as such in output.

> **Core principle: everything is parametric in `N` = the user's chosen sessions/week.**
> `N` is user input across the full range (**2–7**). No rule hardcodes a frequency. Where a
> rule needs to vary, it varies by *band* (`N ≤ 3` / `N ≥ 4`), never by a magic number.
>
> The evidence supports this directly: **frequency has little effect once weekly volume is
> equated** (Q13, Pelland et al. `[confirmed]`). So *volume* is the constrained quantity and
> *frequency* is free to follow the user's availability. Distribute the week into whatever
> `N` the user gave you.

---

## Tier 1 — availability & constraints (ALWAYS. Build these first.)

No citation needed: the **user stated them**, so they are ground truth. These are the
highest-value rules — instantly visible to a user, pure arithmetic, and violated by LLMs
routinely (especially in later weeks as volume ramps and the constraint drifts out of
attention).

| ID | Predicate | Notes |
|---|---|---|
| `AVAIL_SESSION_COUNT` | `count(sessions in week w) ≤ profile.sessionsPerWeek` | ∀w. The single most-violated rule |
| `AVAIL_DAYS` | `∀s: s.day ∈ profile.availableDays` | Only if the user named specific days |
| `AVAIL_DURATION` | `∀s: s.durationMin ≤ profile.maxSessionMinutes` | ∀ sessions, every week |
| `AVAIL_EQUIPMENT` | `∀s, ∀e ∈ s.exercises: e.requires ⊆ profile.equipment` | "no gym" ⇒ no barbell |
| `AVAIL_CONTRAINDICATED` | no session contains a movement excluded by `profile.constraints[]` | e.g. knee injury ⇒ flag deep-loaded knee flexion |
| `PROFILE_NO_INVENTION` | every `profile` field is either user-stated or explicitly `null` | Guards the `INTERPRET` step (§5.0). A silently defaulted field poisons everything downstream and validation *cannot* catch it — the plan is consistent with the *wrong* profile |

**If the clock collapses, this is what ships.** It is a complete, honest deliverable on its own.

---

## Tier 2 — endurance (default modality; cap at ~4 rules)

| ID | Predicate | Threshold | Status |
|---|---|---|---|
| `END_TAPER` | final 2 weeks: volume ↓41–60% vs peak week, **intensity maintained**, **frequency maintained at `N`** | 41–60%, ~2 wks | **`[confirmed]`** Bosquet 2007 + PLOS One 2023 |
| `END_LONG_SESSION_SHARE` | `longestSession(w) ≤ 0.30 × totalVolume(w)` | 30% | `[cited]` Daniels |
| `END_LONGEST_JUMP` | `longestSession(w) ≤ 1.10 × max(longestSession over previous 30d)` | 10% | `[cited]` Nielsen cohort |
| `END_EASY_SHARE` | `count(easy sessions in w) ≥ 0.75 × N` | ≥75% **by session count** | `[cited]` Seiler |

### Notes that matter

- **`END_TAPER` is the best-evidenced rule in the domain** and catches a classic LLM error:
  models taper by reducing *everything* — volume, intensity **and** frequency together —
  which the evidence specifically contradicts. Expect this one to fire.
- **`END_LONGEST_JUMP`, not a weekly-mileage rule.** The famous "10% per week" rule was
  never validated and **failed an RCT** (Buist/GRONORUN). The cohort evidence supports
  capping the **longest single session** instead. Same number, different denominator,
  opposite evidentiary status. If asked why: *this* is the answer.
- **`END_EASY_SHARE` uses session count, and that is a deliberate choice.** "80/20" is
  ambiguous — Seiler classifies whole *sessions*, many studies use *time in zone*, and they
  disagree. Session count matches Seiler's framing and is unambiguous. It is also a **floor,
  not a band**: polarized and pyramidal models disagree about the Z2/Z3 split but agree on
  the ~80% easy base, so a floor is defensible under both. **Do not claim polarized is
  optimal** — most elite observational data is pyramidal.
- **At low `N` the easy-share floor needs care.** At `N=2`, `0.75 × 2 = 1.5` ⇒ 2 easy
  sessions ⇒ no quality work at all. Use `floor()` and treat `N ≤ 2` as a **warning, not a
  violation**. Do not silently produce an all-easy plan for a user with a race goal.

### ⚠️ ACWR — display, do not validate

They ship a `training-load` calculator and market ACWR, so **compute and show it**. But the
`0.8–1.3` "sweet spot" is **discredited**: Impellizzeri et al. (2020) identify mathematical
coupling and confounding, the relationship **disappeared** when data were treated as
continuous, and the authors **requested retraction** of the underlying figure. Nielsen's
cohort found it had little predictive value.

**Ship this caption verbatim:**

> *ACWR shown as a load-progression indicator, using EWMA (Williams 2017). The 0.8–1.3
> "sweet spot" is not used as an injury-risk threshold here — Impellizzeri et al. (2020)
> identify mathematical coupling and have requested retraction of the underlying figure.*

Saying this is a **stronger** signal than using the number silently.

---

## Tier 2 — strength (named, mostly unimplemented — see analysis §5.0.1)

Visible named stubs communicate understanding at ~zero cost. Implement only if time remains.

| ID | Predicate | Threshold | Status |
|---|---|---|---|
| `STR_WEEKLY_SETS` | hard sets per muscle group per week within band | ~10–20, **fractional counting**, diminishing returns | `[confirmed]` Pelland et al. |
| `STR_RIR` | `∀ set: RIR ∈ [0,3]`, default 1–3 | 1–3 RIR | `[confirmed]` Refalo 2024 |
| `STR_STRUCTURE_BY_LEVEL` | `N ≤ 3` **and** novice ⇒ full-body sessions, not a split | band, not a number | `[cited]` |
| `STR_PROGRESSION` | fixed exercise, consecutive non-deload weeks: `est1RM(w) ≥ est1RM(w-1)` | Epley, reps ≤ 10 only | see below |
| `STR_DELOAD` | planned deload every 4–6 weeks | 4–6 wks | **`[CONVENTION]`** |

### Notes that matter

- **`STR_WEEKLY_SETS` — state the counting method.** Direct vs fractional changes the number
  materially; an unstated method makes the threshold meaningless. Band, not an optimum:
  ~+0.24%/set at ~12 sets with clear diminishing returns.
- **Never write "MEV/MAV/MRV" as if it were science.** It is Renaissance Periodization's
  (Israetel's) volume-landmark *model* — publicly contested. Cite it by name like Daniels,
  or leave it out.
- **`STR_DELOAD` is convention.** Deload evidence is limited and equivocal; surveyed athletes
  largely felt they could progress without it, and one study found no difference vs
  cessation. Contrast `END_TAPER`, which *is* well-evidenced — a good illustration that
  similar-looking rules can have very different standing.
- **`STR_PROGRESSION` is deliberately narrow, and that is the point.** Tonnage is confounded
  by rep range (3×10@60kg "beats" 5×3@100kg); est-1RM breaks above ~10 reps; exercise swaps
  break comparability; deloads are intentional regressions. So: fixed exercise, non-deload
  weeks, low reps only, limitations stated. **Do not ship `tonnage(w) > tonnage(w-1)`.**
- **Hybrid / HYROX** (unimplemented, named): same-day endurance+strength separated by ≥3 h
  (6+ preferred); avoid hard lower-body lifting straight after hard running. Interference is
  real but **smaller and more conditional** than older literature implied — running
  interferes more than cycling; hypertrophy largely unaffected.

---

## Frequency handling — `N` from 2 to 7

| `N` | Endurance shape | Strength shape | Watch for |
|---|---|---|---|
| 2 | both easy, or 1 easy + 1 quality | full-body ×2 | `END_EASY_SHARE` floor degenerates — warn, don't fail. Volume may not support an ambitious goal |
| 3 | 1 long, 1 quality, 1 easy (experienced) · all easy (novice) | full-body ×3 | The common case, **not** the only case |
| 4–5 | add easy volume before adding intensity | upper/lower | Don't let quality sessions scale linearly with `N` |
| 6–7 | most added sessions are easy | PPL or upper/lower ×2 | Novice at `N ≥ 6` is itself a warning |

**Rule: added frequency buys easy volume, not more hard sessions.** Quality sessions should
grow far more slowly than `N` — this is where an LLM will over-prescribe intensity as `N`
rises, and `END_EASY_SHARE` is what catches it.

---

## Experience handling

Per Q20, the research **does not** support a rich per-level threshold table — most
well-evidenced endurance thresholds (taper, long-run share, longest-run jump) are **not**
stratified by experience. Inventing per-level numbers would be fabrication.

**Experience changes plan *structure*, not the *numbers*:**

| Level `[CONVENTION]` | Structural effect |
|---|---|
| Novice (0–1 yr) | Endurance: early weeks predominantly easy. Strength: full-body at `N ≤ 3`, linear progression (Starting Strength-style) |
| Intermediate (1–3 yr) | Splits available at `N ≥ 4`; periodized progression |
| Advanced (3+ yr) | Higher volume; specialised splits or high-frequency full-body |

The levels are **convention, not a validated taxonomy** — time-served is a poor proxy. So
**ask "have you done this before?"** rather than demanding a self-assessed expertise label,
and define the categories explicitly wherever they are used.

---

## Output honesty checklist

Before publishing, confirm:

- [ ] Every tier-2 threshold carries `[confirmed]` / `[cited]` / `[CONVENTION]`
- [ ] ACWR caption present if ACWR is shown
- [ ] TSS labelled as approximated (no power files ⇒ duration × intensity estimate)
- [ ] `STR_PROGRESSION` limitations stated if strength implemented
- [ ] Profile visible in output, with `null` fields shown as "not stated"
- [ ] Round-1 violations shown even where round 2 fixed them
