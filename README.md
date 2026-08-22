# Validated Training Plan Pipeline — aitrainingplan.app

A multi-step agentic workflow that turns a free-text training request into a **plan checked
against the athlete's stated constraints and against cited sports-science rules**.

Built in 40 minutes for the We The Flywheel Sr Agentic Engineer task.

## The workflow

```
free text  ->  INTERPRET  ->  GENERATE  ->  VALIDATE  ->  REPAIR  ->  report
              (agent 1)     (agent 2)    (pure code)   (agent 3,
                                          NO LLM       conditional,
                                                       bounded)
```

| Step | Tool | Input -> Output |
|---|---|---|
| 1. **INTERPRET** | Claude, forced tool-call | free text -> normalised `AthleteProfile`. Unstated fields become **explicit nulls** listed in `assumptionsMade` — never guessed |
| 2. **GENERATE** | Claude, forced tool-call | profile -> 8-week `Plan` (weeks -> sessions) |
| 3. **VALIDATE** | **Plain TypeScript/JS — zero LLM calls** | `(plan, profile)` -> `Violation[]` |
| 4. **REPAIR** | Claude, forced tool-call | only the violating weeks + the violations -> corrected weeks, spliced back, **whole-plan re-validation** |
| 5. **REPORT** | — | `output/result.json` with every round's violations and a timestamped trace |

## Why step 3 is not an LLM

This is the design decision the whole thing rests on. The product's own marketing says *"two
AI models debate your data independently"* — but **two models that agree can still both be
wrong about arithmetic.** Validation here is falsifiable: `week 5: 48min of 150min = 32.0%,
limit 30.0%` either holds or it does not, is checkable by the reader, is free, and is
deterministic — which is what makes a repair loop's convergence *observable* rather than
hoped for.

## Two tiers of rules

**Tier 1 — the athlete's stated constraints.** Session count, session duration, available
days, equipment, contraindications. These need **no citation** — the user stated them — and
they are the failures a real user notices instantly.

**Tier 2 — domain rules, each cited:**

| Rule | Threshold | Source |
|---|---|---|
| `END_TAPER` | final week 41-60% below peak, **intensity and frequency maintained** | Bosquet 2007 + PLOS One 2023 meta-analyses |
| `END_LONG_SESSION_SHARE` | longest session <= 30% of weekly volume | Daniels |
| `END_LONGEST_JUMP` | longest session <= 110% of the longest in the prior 4 weeks | Nielsen cohort |
| `END_EASY_SHARE` | >= 75% of **sessions** easy | Seiler |

### Two deliberate choices worth flagging

**`END_LONGEST_JUMP` is not the "10% per week" rule.** That rule was never validated and
**failed an RCT** (Buist / GRONORUN). The cohort evidence supports capping growth of the
**longest single session** instead — same number, different denominator, opposite
evidentiary status.

**ACWR is deliberately not used as an injury threshold.** It is the product's headline
metric, but Impellizzeri et al. (2020) show the `0.8-1.3` "sweet spot" figure suffers
mathematical coupling, the relationship disappears when the data are treated as continuous,
and the authors have **requested its retraction**. Displaying it is fine; validating against
it would not be.

## Result

Tier 1: **zero violations in every round** — the generator respected the athlete's stated
constraints throughout.

Tier 2: `12 -> 8 -> 6` violations across three rounds. The run ends **UNRESOLVED**, and
publishes the residuals rather than hiding them. See [BREAKAGES.md](BREAKAGES.md) for what
broke, why, and what I changed.

## Run it

```bash
npm install
echo "ANTHROPIC_API_KEY=sk-..." > .env
node src/pipeline.mjs "I can train 4 times a week, 50 minutes each, never done structured running, 10k in 8 weeks"
```

## Files

- `src/pipeline.mjs` — orchestration and the three agent steps
- `src/validate.mjs` — the deterministic validator
- `src/schema.mjs` — forced tool schemas
- `output/result.json` — full run: profile, plan, per-round violations, trace
- `BREAKAGES.md` — **what broke and how I fixed it**
