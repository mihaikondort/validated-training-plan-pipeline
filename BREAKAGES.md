# Breakage log — recorded live during the 40-minute build

## B1 — 13:17 — Violation messages were self-contradictory ("40min, need <= 40min")

**Symptom.** Round 1 reported `[END_LONGEST_JUMP] w3: 40min (need <= 40min)` and
`[END_LONG_SESSION_SHARE] w5: 30% of weekly volume (need <= 30%)`. The rule fired, but the
message said the observed value equalled the limit.

**Cause.** The comparison was exact (`0.3018 > 0.30`, `40 > 39.6`) but the *message* passed
both numbers through `Math.round()`. So a real violation rendered as a contradiction.

**Why it mattered.** Not cosmetic. A repair step is an LLM reading these strings. Telling a
model "40 must be <= 40" gives it nothing to act on, so it either no-ops or changes
something at random. A misleading error message silently degrades the next agent step.

**Fix.** Report the true threshold to 1dp and the exact minute value.

## B2 — 13:18 — Repair loop failed to converge: 15 -> 8 -> 6 violations

**Symptom.** Each round fixed some violations and introduced others. Worst case, week 8's
taper got *further* from target every round: 24% -> 28% -> 8% below peak (target 41-60%).

**Cause — the interesting one.** `REPAIR` was given only the *offending weeks*, per the
"targeted, not regenerative" design. But `END_TAPER` is a **global** rule: "41-60% below peak"
is meaningless without knowing the peak week's volume, which lives in weeks the repair step
never saw. So the model was asked to satisfy a constraint whose target it could not compute.

Worse, two rules were in direct tension on the same week: fixing `END_LONG_SESSION_SHARE` on
week 8 (shorten the long run relative to the week) pushes volume *up*, which moves the taper
*away* from its 41-60% reduction. Repairing them independently produced oscillation.

**Fix.** Pass a whole-plan weekly-volume summary into the repair step, and compute the
explicit target volume for taper violations rather than restating the percentage rule. The
step stays targeted in what it may *edit*, but is given the global context it needs to
*reason*. Re-validation was already whole-plan, which is why the regressions were caught
rather than shipped.

**Design note kept:** the bound of 2 repair rounds stayed. A pipeline that reports residual
violations honestly is better than one that loops until it gets lucky.

## B3 — 13:20 — After fixing B2, the loop still would not fully converge (12 -> 8 -> 6)

**Symptom.** With honest messages and whole-plan context, each round now made real progress
(taper: 23% -> 41% -> 40% below peak, against a 41-60% target — one minute short). But six
tier-2 violations survived the 2-round bound.

**Diagnosis — not a bug.** The residuals cluster on `END_LONG_SESSION_SHARE` at 30.3%,
30.4%, 32.0% and `END_LONGEST_JUMP` at 43min vs a 41min cap. These are near-misses, and the
rule set is **over-constrained for this specific profile**: 4 sessions/week at 50 min each,
with a long run capped at 30% of weekly volume, means the other three sessions must carry
70% of the week — while `END_LONGEST_JUMP` simultaneously caps how fast the long run may
grow and `END_TAPER` demands a 41-60% cut in the final week. For a novice on 4x50min there
is very little feasible space left.

**Decision.** Stop at the bound and publish the residuals rather than loosening a cited
threshold to force a green run. Tuning `END_LONG_SESSION_SHARE` from 30% to 33% would have
cleared most of them, but the 30% figure is Daniels' and moving it to make my own pipeline
look better would be exactly the kind of quiet dishonesty the validator exists to prevent.

**What I would do next with more time:** make the validator report *feasibility* explicitly —
detect that the active constraint set has an empty solution space for a given profile and
say so ("this goal is not reachable in this time budget"), rather than emitting six
near-miss violations that imply the plan is merely sloppy.

## Tier 1 note

Tier-1 (availability) violations were **zero in every round**. The generator respected
session count, session duration and equipment throughout. That is the honest result — the
failures were all in tier-2 domain rules, not in the user's stated constraints.
