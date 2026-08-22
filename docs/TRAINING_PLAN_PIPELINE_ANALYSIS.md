# Flywheel Sr Agentic Engineer — 40-minute task — Analysis

**Status:** 🔬 Analysis (2026-08-22) · **rev 6** — post-Codex-review, post-recon. No code written yet.
**Target site:** aitrainingplan.app (chosen from a 5-site menu)
**Constraint:** 40 minutes wall-clock, timer starts on `Begin`; preparation before that click is unrestricted.
**Companion research:** `ENDURANCE_TRAINING_DOMAIN_RESEARCH.md` *(not yet written — this doc lists the questions it must answer)*
**Implementation artifact:** `TRAINING_PLAN_PIPELINE_PLAN.md` *(not yet written — from ChessPlaybook's `IMPLEMENTATION_PLAN_TEMPLATE.md`)*

> **Rev 2 corrects two errors in rev 1.** Rev 1 proposed deliberately engineering a
> pipeline failure so there would be something to narrate — that is manufacturing evidence,
> and it is rejected (§7). Rev 1 also assumed the task is greenfield; we have not verified
> that (§2). Both corrections widen the design rather than narrow it.
>
> **Rev 3 corrects a third error.** The product serves **two** audience segments — endurance
> athletes *and* gym goers — which rev 1 and rev 2 collapsed into one. They need structurally
> different plans and different validation rules (§4.2, Q11–Q18).
>
> **Rev 4 adds the inputs the whole thing hangs on.** Availability and experience are hard
> constraints and threshold parameters, not profile decoration — and the validator must take
> the profile, not just the plan (§4.3).
>
> **Rev 5 sharpens that input.** Frequency and experience form a *matrix*: at the same
> weekly frequency, a beginner's plan differs from an experienced athlete's **structurally**,
> not just in magnitude — so rules key on the cell, not on a global multiplier (§4.3b).
>
> **Rev 6 folds in an independent Codex review and live-site recon.** Codex found a
> hard-requirement failure: the pipeline had only *one guaranteed* LLM step (§5). Recon found
> their shipped `prompt-builder` tool has the exact gap Mihai identified (§4.4).

---

## Executive conclusion

The brief we have seen asks for "a multi-step agentic workflow with at least two distinct
agent steps (e.g. generate → validate → publish)", a link to the result, and a walkthrough
of **where the pipeline broke and how it was fixed**.

Two things follow, and the second is the one that changed between revisions.

**First: the walkthrough requirement is satisfied by honest instrumentation, not by
sabotage.** Any real multi-step LLM pipeline built in 40 minutes will break — schema drift,
malformed tool output, a repair step that overwrites valid work, a rate limit. The job is
to *notice, diagnose and record* those breakages as they happen, not to arrange them.
Deliberately planting a failure is both dishonest and fragile, and it collapses under a
single follow-up question. The concrete preparation this implies is a breakage log kept
live during the build (§8), not a design choice.

**Second: we do not actually know the shape of the task yet.** Everything we have read is
the *card on the site-picker page*. The real brief appears after `Begin`. It may be
greenfield, it may be an existing repository with a task list, or it may be a genuinely
broken flow we are asked to repair — in which case "where the pipeline broke" is plain past
tense about *their* code. §2 enumerates the shapes and §3 restricts preparation to work
that pays off under all of them.

The **provisional** build, should the task turn out to be greenfield and open-ended, is a
periodized training plan generator — driven by the user's **availability and experience**
(§4.3) and dispatching on **modality** (endurance / strength / hybrid, §4.2) — with a
deterministic validator:

`generate (LLM) → validate (pure TypeScript, no LLM) → repair (LLM, bounded, targeted) → publish (Artifact)`

Its distinguishing property is that the validator is falsifiable logic rather than an LLM
judging an LLM, in two tiers. **Tier 1** checks the plan against what the user actually
asked for — session count against available days, duration against the time budget,
exercises against available equipment. These need no citation (the user stated them), are
the failures a user notices instantly, and are violated by LLMs routinely. **Tier 2** checks
domain rules whose thresholds are a function of experience level. Both are arithmetic over
the plan object: they hold or they do not.

That is the difference between a demo and an engineering artifact — and it is a step a
model-debate architecture structurally cannot provide, because two models that agree can
still both be wrong about arithmetic (§4.1.3).

This remains **provisional**. It is a default to fall back on, not a commitment.

---

## 1 · Question being answered

> Given 40 minutes, no access to the target product's API, and a task whose exact shape is
> not yet known, what preparation maximises the expected quality of the delivered artifact?

Note the shift from rev 1. The question is no longer "what should I build" — that cannot be
settled until the brief is read. It is "what can be prepared now that will be useful
regardless of what the brief says".

---

## 2 · Task-shape uncertainty — the primary unknown

**What we have actually seen:** the site-picker card, containing a one-paragraph role brief
and an audience blurb. **What we have not seen:** the task page behind `Begin`.

Plausible shapes, with the preparation each rewards:

| # | Shape | Signals it | What it rewards |
|---|---|---|---|
| S1 | **Greenfield** — build a workflow from nothing | Card's wording, "ship a multi-step agentic workflow" | A rehearsed scaffold and a ready architecture |
| S2 | **Existing repo + task list** — pick up defined tasks | "the project is built already"; common in timed assessments | Fast codebase orientation; discipline in following an existing structure |
| S3 | **Fix a broken flow** — a deliberately broken pipeline to repair | "where the pipeline broke" reads naturally as past tense about *their* code | Debugging method; reading unfamiliar code fast |
| S4 | **Open-ended** — "move the needle on this product" | "the one you'd most want to move the needle on" | Product judgment; picking a scoped, shippable win |

**S3 deserves particular weight.** Re-read the sentence: *"Link to the result and walk us
through where the pipeline broke and how you fixed it."* Rev 1 read that as "your pipeline
will break, tell us about it". It reads at least as naturally as "here is a broken pipeline,
fix it and explain the fix" — which would be a well-designed assessment, since it tests
debugging rather than greenfield generation and is far more repeatable across candidates.

**Consequence:** the first 3–5 minutes after `Begin` are *reading*, not typing. Resisting
the urge to start coding against a pre-formed plan is itself the skill being tested. A
prepared plan is an asset only if it is held loosely — the failure mode is executing a
rehearsed S1 build against an S3 brief.

### 2.1 First-five-minutes decision tree

The S1–S4 table above is *preparation material*. It is too analytical to carry mentally at
minute zero. This is the operational version — the only part of §2 to actually hold in
your head:

```
Read the brief. Twice. Type nothing.
│
├─ Is there a repo / codebase?
│  │
│  ├─ NO ──────────────────────────────► S1/S4: use the scaffold, build §5.
│  │                                     Tier 1 validation is the deliverable.
│  │
│  └─ YES ─► RUN IT FIRST (before reading any source)
│            │
│            ├─ It errors / a failure is described  ──► S3: REPRODUCE, then §6.
│            │                                          The error message is
│            │                                          breakage-log entry #1.
│            │
│            └─ It runs fine, there is a task list  ──► S2: follow their structure,
│                                                       do not impose §5.
│
└─ In every branch: start BREAKAGES.md with a timestamp before the first edit.
```

Three rules that hold in all branches:

1. **Run before read.** An actual error message beats ten minutes of code reading.
2. **Reproduce before fix.** A fix without a reproduction cannot be narrated credibly.
3. **The link is a deliverable, not a formality.** Reserve time for it (§10.1).

---

## 3 · What preparation survives all four shapes

Ranked by expected value across S1–S4:

| # | Preparation | S1 | S2 | S3 | S4 | Notes |
|---|---|---|---|---|---|---|
| R1 | **Domain research** — endurance training rules, ACWR, CTL/ATL/TSB (§9) | ✅ | ✅ | ✅ | ✅ | Pays off in every shape: you cannot fix, extend or judge a training-plan pipeline without knowing what a correct plan looks like. **Highest-value prep.** |
| R2 | **Working env** — Node, TS, `@anthropic-ai/sdk`, key verified by a real call | ✅ | ✅ | ✅ | ✅ | Auth failures at minute 3 are unrecoverable and entirely preventable |
| R3 | **Product literacy** — their vocabulary, features, existing AI claims (§4) | ✅ | ✅ | ✅ | ✅ | Cheap, already largely done |
| R4 | **Breakage-log discipline** — file open, timestamped entries | ✅ | ✅ | ✅ | ✅ | The deliverable the brief explicitly asks for, under every reading |
| R5 | **Debugging checklist** for an unfamiliar repo (§6) | ⬜ | ✅ | ✅ | ⬜ | Only prep that specifically serves S3 |
| R6 | **Provisional architecture** (§5) | ✅ | ⬜ | ⬜ | ✅ | Useful, but must be held loosely |
| R7 | **Rehearsed publish path** to an Artifact | ✅ | ✅ | ✅ | ✅ | "Link to the result" is required in every shape |

R1 is the strongest single investment and the reason the research pass matters more than
the implementation plan. R5 is the gap rev 1 left entirely open.

---

## 4 · Target product — what was verified

Fetched from https://aitrainingplan.app on 2026-08-22:

- **Domain:** adaptive AI coaching, marketed to **endurance athletes and gym goers** — the
  site's own sport list is run, bike, swim, triathlon, **HYROX**. The site's *visible*
  feature set leans endurance (CTL/ATL/TSB, ACWR, race predictions), but the audience is
  explicitly both, and HYROX is a hybrid endurance+strength format. See §4.2.
- **Inputs:** Strava, Garmin, Apple Health, Zwift, blood work, sleep, HRV; athlete profile
  (zones, race history, goals, equipment, injuries).
- **Outputs:** auto-adjusting plans, **CTL/ATL/TSB** curves (fitness/fatigue/form),
  injury-risk scoring via **ACWR** (acute-to-chronic workload ratio), race predictions,
  fueling strategies, daily prescriptions.
- **Their loop:** Connect data → AI builds plan → Deliberate & refine → Train → Loop & evolve.
- **Their existing AI framing:** "two AI models debate your data independently", then
  synthesise a consensus.
- **Site sections:** Features, Why ATP, Calculators, FIT Tools, Nutrition, Alternatives, Guides.
- **Access:** closed beta, waitlist-gated.

### 4.1 Consequences

1. **No product API.** Anything built must be self-contained; nothing may depend on
   authenticating into their beta. Hard constraint. *(Caveat: under S2/S3 they may supply
   credentials or a fixture set — re-check on reading the brief.)*
2. **Their metric vocabulary is public and specific.** Naming ACWR and CTL/ATL/TSB means
   speaking the product owner's language rather than generic fitness terms. Free credibility,
   and it is why R1 outranks everything else.
3. **They already claim multi-model debate.** "Two LLMs argue and agree" is *their shipped
   feature*, not a contribution — building it demonstrates nothing new and invites "he
   rebuilt what we have, worse, in 40 minutes." A deterministic validator is the
   complementary move: exactly what a debate architecture cannot provide, since two models
   that agree can still both be wrong about arithmetic.
4. **Two audience segments, not one.** The site-picker card names *"endurance athletes
   **and gym goers** who want a plan without a coach"*. Rev 1 and rev 2 both dismissed the
   second half as loose wording; that was wrong — the card is written by the product owner,
   and **HYROX** in their own sport list is precisely a hybrid endurance+strength format.
   Treat both segments as real. See §4.2.

### 4.2 The two modalities need different rules

Endurance and resistance training are governed by structurally different logic. A single
ACWR-and-taper validator applied to a hypertrophy block would be nonsense, and would signal
exactly the skimmed-domain impression we are trying to avoid.

| Dimension | Endurance | Strength / gym |
|---|---|---|
| Load unit | TSS (duration × intensity) | tonnage: sets × reps × load |
| Progression | weekly volume ramp, ACWR | progressive overload on load/reps |
| Intensity model | zones (3/5/7), polarized distribution | %1RM, RPE / RIR |
| Volume budget | weekly hours or km | weekly hard sets **per muscle group** |
| Recovery structure | recovery weeks, race taper | deloads, per-muscle-group frequency |
| Failure risk modelled | overuse injury (ACWR) | joint/CNS fatigue, insufficient recovery |
| Peak event | a race, on a fixed date | often none — open-ended progression |

The last row is the sharpest structural difference: an endurance plan is anchored to a race
date and everything periodizes backwards from it, whereas a hypertrophy or general-strength
plan frequently has no terminal event at all. Any schema assuming a race date will not fit
the gym segment.

**Design implication.** The validator should **dispatch on modality**: a shared rule set for
what is universal (progressive overload exists, recovery is scheduled, volume is bounded)
plus a modality-specific rule set. Concretely:

```
validate(plan) →
  shared rules      (recovery present, monotonic-ish progression, bounded ramp)
  + endurance rules (ACWR band, 80/20 distribution, taper, long-session share)
  | strength rules  (weekly hard sets per muscle group, frequency, deload cadence, RIR)
  | hybrid rules    (HYROX: both, plus interference-effect scheduling)
```

This is not scope creep — it is a *better* demonstration than a single-modality validator,
because it shows the domain was understood at the level the product actually serves. Under
time pressure, implement one modality fully and stub the other with its rule names visible;
a visible, named stub communicates understanding at near-zero cost, whereas a silently
missing segment reads as a gap.

**Open question for research:** does the *interference effect* (concurrent endurance and
strength training blunting strength/hypertrophy adaptation) impose scheduling constraints
that a hybrid/HYROX validator should enforce? See Q16.

### 4.3 Availability and experience are primary inputs, not profile decoration

The product's own positioning is *"a plan without a coach"*. What a human coach actually
does first is ask **how much time do you have, and what have you done before** — then
builds backwards from the answers. A generated plan that ignores either is not a worse
plan; it is an unusable one.

These belong in the schema as **hard constraints**, and they split into two kinds that the
validator must treat differently:

**(a) Availability — hard constraints, checkable with no domain knowledge at all**

| Input | Validator rule |
|---|---|
| Sessions per week available | `sessions(week) ≤ availableDays` — for every week |
| Which days | no session scheduled on an unavailable day |
| Max minutes per session | `duration(session) ≤ maxSessionMinutes` — for every session |
| Equipment / facility access | every prescribed exercise is performable with the listed equipment |
| Constraints & injuries | no contraindicated movement appears |

These are the **highest-value rules in the entire validator** and the argument is worth
making explicitly in the walkthrough:

- They need **no citation** — the user stated them, so they are ground truth. Contrast with
  ACWR, where the threshold itself is contestable (Q1).
- They are the failures a real user notices **immediately**, unlike a subtly wrong intensity
  distribution.
- LLMs violate them **routinely** — a model asked for a 4-day plan will happily emit a week
  with 5 sessions, or a 75-minute session for a user who said 45, especially in later weeks
  as the volume ramps and the constraint drifts out of attention.
- They are pure arithmetic over the plan object: no sports science required to check them.

That combination — high user impact, zero domain uncertainty, high LLM violation rate — is
exactly what a deterministic validation layer is *for*. If only one rule set gets
implemented under time pressure, **it is this one**, not the exotic sports science.

**(b) Frequency × experience is a matrix, not two independent dials**

The two minimum questions a user must answer are:

1. **How many times per week can you train?**
2. **Have you done this before?**

These are *independent* inputs, and the plan is a function of **both cells together**. Two
users who both answer "3 times per week" get materially different plans if one is an
absolute beginner and the other is experienced — and the difference is **structural, not a
scaled-down version of the same plan**:

| 3×/week, endurance | Absolute beginner | Experienced |
|---|---|---|
| Session mix | all easy / conversational; possibly run-walk | 1 long, 1 quality (intervals or tempo), 1 easy |
| Intensity | high intensity deferred until a base exists | structured intensity from week 1 |
| Progression driver | frequency and consistency first, then duration | volume and intensity, periodized |
| Limiting factor | tissue tolerance, habit formation | aerobic ceiling / recovery |

| 3×/week, strength | Absolute beginner | Experienced |
|---|---|---|
| Split | full-body every session | upper/lower or push/pull/legs |
| Exercise selection | few compound lifts, technique-led | wider selection incl. accessories/isolation |
| Progression driver | linear — add load nearly every session | slower, periodized; needs planned variation |
| Limiting factor | motor learning / technique | accumulated fatigue, volume tolerance |

The beginner columns are not "the experienced plan with smaller numbers". Full-body 3× vs a
push/pull/legs split is a different plan shape; all-easy vs 1-quality-session is a different
plan shape. A generator that only scales magnitudes will produce plausible-looking plans
that are **wrong for one of the two users**, and — importantly — wrong in a way that
threshold-checking alone will not catch.

**Two consequences for the design:**

1. **Validator rules must be keyed on the (frequency × experience) cell**, not on
   experience as a global multiplier. `thresholds = f(experience)` from the previous draft
   is too weak; it is at minimum `rules = f(modality, experience, frequency)`.
2. **Some structural rules are checkable and worth having**, e.g. *no high-intensity
   sessions in the first N weeks of an absolute-beginner endurance plan*, or *a beginner
   3×/week strength plan uses full-body sessions, not a split*. These are exactly the kind
   of error an LLM makes — it pattern-matches to the most common plan on the internet,
   which is written for an intermediate trainee — and exactly the kind a deterministic
   check catches cheaply.

**Product note:** two questions is a deliberately tiny input surface, and that fits the
product's "a plan without a coach" positioning — the onboarding friction has to be near
zero. It is worth stating in the walkthrough that the schema asks the *fewest* questions
that still determine plan structure, rather than building an elaborate profile form.

**Open questions raised:** Q19–Q22 in §9.2.

---

## 4.4 · Live-site recon (2026-08-22)

Technical and content reconnaissance of `aitrainingplan.app`, done pre-timer.

**Stack:** Cloudflare-fronted **static site** (`Last-Modified` on `/`, long `s-maxage`,
`cf-cache-status: DYNAMIC` at the edge). Client-side search via **Pagefind** (WASM), which
means a static site generator — Astro or similar. CSP whitelists `https://crm.tfw.bz` and
`https://api.tfw.bz` for scripts/XHR: **the dynamic parts call We The Flywheel's own shared
infrastructure**, the same `tfw.bz` domain as the hiring site. No third-party app platform.

**Content surface** — 779 URLs in the sitemap, mirrored across **5 locales**
(en / de / es / fr / pt), 154 pages each:

| Section | EN pages | What it is |
|---|---|---|
| `/alternatives/` | 78 | Competitor pages (Garmin, Whoop, Strava, Zwift…) **+ 50 per-feature pages** (`garmin-body-battery`, `whoop-strain-coach`, `strava-fitness-freshness`…) |
| `/learn/guides/` | 23 | Long-form guides — injury recovery, training plans, gear |
| `/tools/` | 22 | 9 **calculators**, 9 **FIT-file utilities**, 1 **prompt-builder** |
| `/compare/` | 19 | Head-to-head comparisons |
| `/nutrition/` | 11 | Product comparisons and buying guides |

This reframes the product: it is a **programmatic-SEO content machine** with a
waitlist-gated app behind it. The *content and tooling layer* is the part that is live,
public, and improvable — which matters directly for what "move the needle" can mean.

### 4.4.1 The single most useful finding — their `prompt-builder`

`/en/tools/prompt-builder/` **generates a structured prompt for the user to copy-paste into
ChatGPT, Claude, or Gemini. It does not call an LLM. It does not validate anything.**

Its inputs: race type (5K → Ironman, or custom), race date, **weekly hours available**,
request type (full week / single workout / race week / recovery week), optional biometrics,
optional Strava/Garmin/Apple Health autofill. Example output shown on the page:

> "CTL 47, TSB -5, HRV trending down 3 days. Knee mild discomfort. 10h available. Build phase week 12."

**Two observations, both actionable:**

1. **There is no experience-level input.** The tool asks *how much time* but never *what
   have you done before* — precisely the gap identified in §4.3b. A beginner and a
   10-year veteran with the same weekly hours receive the same prompt, and therefore get
   structurally wrong plans for one of them. This is not a hypothetical weakness in a
   competitor; it is an unfixed gap in **their own shipped tool**, and §4.3b already argues
   why it matters.
2. **It stops exactly where an agentic pipeline would start.** It ends at "here is a prompt,
   go paste it somewhere". The natural next step — call the model, validate what comes back
   against the user's stated constraints, repair, and return a checked plan — is precisely
   the `generate → validate → publish` shape the brief asks for.

**Consequence for the provisional build:** the strongest S1/S4 framing is no longer a
generic plan generator. It is *"your prompt-builder, completed"* — the missing back half of a
tool they already ship, plus the experience input it lacks. That is a far better answer to
"move the needle on this product" than a freestanding demo, and it needs no access to their
gated beta.

**Caveat, per §2:** this is still the S1/S4 fallback. If the brief behind `Begin` describes
a different task, this recon informs it but does not override it.

---

## 5 · Provisional architecture — for S1/S4 only

Held loosely. Do not execute this against an S2/S3 brief.

**Rev 6 change (Codex finding #1).** The previous shape —
`generate → validate → repair → publish` — has only **one guaranteed LLM step**. If
validation passes, `repair` never runs, and the deliverable fails the brief's explicit
"at least two distinct agent steps" requirement. A deterministic validator is excellent
engineering but it is *not* an agent step.

This was a direct consequence of the rev-2 correction: removing the engineered failure also
removed the guaranteed second agent step, and nothing flagged it. The fix is a second LLM
step that runs **unconditionally**, not one contingent on failure.

```
RAW USER INPUT (free text, as a real user would type it)
  "I can train 3 times a week, never really done this before,
   want to run a 10k in October, no gym, dodgy left knee"
        │
        ▼
[1] INTERPRET — LLM, schema-forced        ◄── guaranteed agent step 1
        │   free text → AthleteProfile {
        │     modality, frequency/week, available days, max session minutes,
        │     equipment, experience: novice|intermediate|advanced,
        │     goal, race date?, constraints[] }
        │   unstated fields → explicit nulls, never guesses
        ▼
[2] GENERATE — LLM, schema-forced         ◄── guaranteed agent step 2
        │   profile → Plan { weeks[] → sessions[] }
        ▼
[3] VALIDATE(plan, profile) — pure TypeScript, zero LLM, deterministic
        │   tier 1: availability & constraints  (user-grounded, no citation needed)
        │   tier 2: domain rules, keyed on (modality, experience, frequency)
        │   emits: Violation[] { ruleId, week, observed, expected }
        │
        ├── clean ────────────────────────────────────┐
        ▼                                             │
[4] REPAIR — LLM, conditional, bounded                │
        │   receives ONLY violations + offending weeks│
        │   max 2 rounds → then hard-fail             │
        └──────────► back to [3] ─────────────────────┤
                                                      ▼
                                    [5] PUBLISH — Artifact:
                                      profile (visible, editable) + plan
                                      + validation report + run trace
```

### 5.0 Why INTERPRET is the right second step

It was chosen over the alternatives (a critic, a summariser, a "coach voice" rewriter)
because it is the only candidate that is genuinely *load-bearing* rather than decorative:

- **It is the product's real front door.** §4.4.1 shows their prompt-builder takes rigid
  form fields; a user actually says "three times a week, never done this, 10k in October".
  Turning that into a normalised profile is the work.
- **It is where the experience input enters** — the gap in their shipped tool (§4.4.1) and
  the input the whole plan structure hangs on (§4.3b).
- **It creates the pipeline's most interesting failure mode**, honestly rather than by
  design: an interpreter that *guesses* an unstated field silently poisons everything
  downstream. A profile that says `experience: intermediate` when the user never said so
  produces a plan that is wrong in a way validation cannot catch — because the plan is
  perfectly consistent with the *wrong* profile. Forcing explicit nulls and surfacing them
  is the mitigation, and this is a genuinely good walkthrough point.
- **It is cheap** — one small schema-forced call, seconds of wall-clock.

**Rule: INTERPRET must never invent.** Unstated fields become `null` and are reported as
"assumed / not stated", never silently defaulted. A defaulted field is indistinguishable
from a stated one once it is downstream, which is exactly how multi-step LLM pipelines
produce confident nonsense.

### 5.0.1 Scope discipline (Codex findings #4, #10)

The doc has accumulated more domain sophistication than 40 minutes can deliver:
CTL/ATL/TSB charting, ACWR, strength rules, hybrid/HYROX, experience × frequency matrices.
**Decided now, so it is not decided under time pressure:**

| Component | Decision |
|---|---|
| Default modality | **Endurance.** Aligns with the site's visible metrics and its prompt-builder |
| Strength / hybrid | **Schema-extensible, rules named but unimplemented.** A visible named stub communicates understanding at ~zero cost |
| Tier 1 (availability) rules | **Always. The centrepiece.** If the clock collapses, this is what ships |
| Tier 2 (domain) rules | 3–5 rules maximum, each cited, visibly scoped |
| CTL/ATL/TSB chart | **Cut unless time remains.** Nice-to-have; not load-bearing |

Ordering rule for the build: **tier 1 before tier 2, always.** Tier 1 needs no research, no
citation, and catches the failures a user would actually notice.

### 5.1 Why validate is not an LLM call

The load-bearing decision. Stated explicitly so it can be defended in the walkthrough:

- **Cost/latency:** zero tokens, microseconds — can run on every iteration for free.
- **Determinism:** the same plan always yields the same violations. A repair loop whose
  oracle is nondeterministic cannot be shown to converge.
- **Falsifiability:** "week 7 ACWR = 1.47, limit 1.30" is checkable by the reader. "The
  judge model rated this 6/10" is not.
- **Honest division of labour:** the model is good at generating plausible structured
  content and bad at arithmetic consistency across 12 weeks. Code is the reverse.

### 5.2 Repair must be targeted, not regenerative

Feeding the whole plan back with "fix it" invites the model to rewrite everything —
including weeks that were already valid, which then break other rules and prevent
convergence. Repair receives only the violating weeks plus the violation list; its output
is spliced back in.

**Known trap:** splicing a week changes its neighbours' ramp ratios, so re-validation must
be whole-plan, never per-week.

### 5.3 Convergence must be bounded

Max 2 repair rounds, then fail loudly with residual violations shown in the report. A
pipeline that admits "this rule still fails, here is why" is a stronger artifact than one
that loops until it gets lucky. **Non-convergence is an acceptable, publishable outcome.**

---

## 6 · If the task is S2 or S3 — orientation checklist

The gap rev 1 left open. Under a fix-the-broken-flow brief, the first ten minutes decide
the outcome. Order matters:

1. **Read the brief twice** before opening any file. Note exactly what "done" means and
   whether a specific failure is described.
2. **Run it before reading it.** The actual error message is worth more than ten minutes of
   code reading, and it timestamps the first breakage-log entry for free.
3. **Locate the pipeline's step boundaries** — where does data cross between stages? Bugs
   in multi-step LLM systems concentrate at the seams: schema mismatches, unvalidated
   parses, silently swallowed errors.
4. **Check the cheap suspects first**, in order: env/config missing, schema drift between
   what one step emits and the next expects, an error caught and discarded, a retry loop
   with no exit, a prompt referencing a field that no longer exists.
5. **Reproduce before fixing.** A fix without a reproduction is a guess, and it cannot be
   narrated credibly.
6. **Fix the cause, not the symptom** — but if the clock is short, ship the narrow fix and
   *say explicitly* that it is narrow and what the real cause is. That admission scores
   better than a silent patch.
7. **Log every step of the above with timestamps.** Under S3 this log *is* the deliverable.

---

## 7 · On "where the pipeline broke" — rev 2 position

Rev 1 proposed under-specifying the generate prompt so the model would fail validation,
producing a breakage to narrate. **Rejected.**

- It is manufacturing evidence. The walkthrough would describe a failure that was arranged
  rather than encountered, and one honest follow-up question exposes it.
- It is unnecessary. A multi-step LLM pipeline built under time pressure breaks on its own,
  routinely — malformed tool output, schema drift, a repair step overwriting valid work,
  rate limits, truncated JSON. The realistic risk was never a shortage of breakages.
- It optimises for the anecdote at the expense of the artifact, which is backwards.
- It may answer the wrong question entirely: under S3 the breakage is in *their* code and
  nothing we arrange in ours is relevant.

**Replacement position:** build the best pipeline achievable in the time, instrument it so
failures surface clearly rather than silently, and keep a timestamped log of what actually
went wrong and what was done about it. If it runs clean end-to-end — unlikely, but possible
— the honest walkthrough is about the failures encountered *during development*, which is a
legitimate and complete answer to the question asked.

The one legitimate design lesson salvaged from rev 1 needs a correction of its own, which
Codex (finding #9) was right to press on. Rev 2 said "prompts should not be handed the
validator's thresholds". Stated that broadly it is **wrong**, and would produce a worse
product: a generator that is not told the user's constraints cannot possibly satisfy them.

The correct distinction is between the two validator tiers:

| | In the generate prompt? | Why |
|---|---|---|
| **Tier 1** — user-stated constraints (frequency, session length, equipment, injuries) | **Yes, always, explicitly** | The generator cannot comply with a constraint it was never told. Withholding these would manufacture failure — precisely what §7 rejects |
| **Tier 2** — numeric domain thresholds (exact ramp ceiling, exact set counts) | **No — give the principle, not the number** | "Progress gradually with recovery weeks" rather than "ratio ≤ 1.30". The validator then computes pass/fail *independently* |

The reason for the tier-2 half is not to induce failure but to keep the check meaningful:
if the generator is handed the exact predicate the validator tests, the validator is
confirming that the model can copy a number, not that the plan is sound. Validation must be
an independent computation over the output, not a restatement of the prompt.

---

## 8 · Quality invariants

True regardless of task shape:

1. No LLM call inside a validator. Ever.
2. Failures are recorded as they happen, with real timestamps, in `BREAKAGES.md`. Never
   reconstructed afterwards from memory.
3. The published report shows failures that were subsequently fixed. Hiding them destroys
   the artifact's main value.
4. Every domain rule cites a source or is labelled a stated assumption. **Invented
   sports-science thresholds presented as fact would be the worst outcome of this exercise
   — worse than an unfinished pipeline** — because it is the one error a domain owner
   catches instantly.
5. No engineered failures (§7).
6. Fixed, stated inputs. No cherry-picking an input that happens to work. **The profile is
   *visible* in the published output, not hidden** (Codex finding #7) — a hidden fixed input
   makes the workflow feel like a canned demo rather than a product. A hardcoded default
   that the viewer can see and edit is both honest and more product-like.
7. `INTERPRET` never invents an unstated field (§5.0). Nulls are surfaced, not defaulted.

---

## 9 · Open questions for the research pass

Per R1 this is the highest-value preparation, and per §8.4 the rules must be sourced.
`ENDURANCE_TRAINING_DOMAIN_RESEARCH.md` must answer:

| # | Question | Why it matters |
|---|---|---|
| Q1 | ACWR: the accepted "sweet spot" band — and the current state of the *criticism* of ACWR | Their headline metric. There is known methodological pushback; using it naively while unaware of the critique is a trap |
| Q2 | Rolling vs exponentially-weighted ACWR — which is standard? | Changes the arithmetic |
| Q3 | TSS — exact definition and formula | Needed to compute load per session |
| Q4 | CTL/ATL/TSB — exact formulas, time constants (42/7 days?), and what "form" thresholds mean | A published chart must be correct or it is worse than absent |
| Q5 | The "10% rule" for weekly volume — evidence-based or folklore? | If folklore, say so and use a defensible alternative |
| Q6 | Polarized 80/20 — measured over what denominator (sessions? time? TRIMP?), and competing models (pyramidal, threshold) | An 80/20 rule on the wrong denominator is silently wrong |
| Q7 | Taper — evidence-based duration, volume reduction, intensity handling | Final-weeks rule |
| Q8 | Hard/easy spacing and long-run share of weekly volume — sourced values? | Two more rules |
| Q9 | Classical *named* methodologies (Daniels, Lydiard, Friel, 80/20 Endurance) and their periodization conventions | Citing an established methodology beats inventing one |
| Q10 | Standard intensity zone models (3-zone vs 5-zone vs 7-zone) | Any `zone` field must use a real model |

### 9.1 Strength / gym segment (added rev 3, per §4.2)

| # | Question | Why it matters |
|---|---|---|
| Q11 | Weekly **hard sets per muscle group** — the evidence-based effective range, and where the dose-response curve flattens | The strength validator's central volume rule, analogous to ACWR |
| Q12 | Volume landmarks (MEV / MAV / MRV) — are these a validated framework or one popular author's model? | If the latter, cite it as a named methodology, never as established fact |
| Q13 | Training **frequency** per muscle group — what does the evidence say once weekly volume is equated? | Frequency rule; also a common source of bad LLM-generated plans |
| Q14 | **RPE / RIR** scales — definitions, and proximity-to-failure evidence for hypertrophy vs strength | The intensity field for the strength schema |
| Q15 | **Deload** cadence and structure — evidence-based, or convention? | Recovery rule; the strength analogue of a recovery week |
| Q16 | The **interference effect** — does concurrent endurance + strength training impose ordering or separation constraints? | Directly governs any hybrid/HYROX rule set (§4.2) |
| Q17 | Progressive overload — how is it operationalised in a *checkable* way (load? reps? tonnage? est. 1RM?) | A validator cannot check "progressive overload" without a concrete operational definition |
| Q18 | Named strength methodologies (5/3/1, Starting Strength, RP, Juggernaut) and their periodization conventions | Strength counterpart to Q9 — cite an established structure rather than inventing one |

Q17 is the strength segment's hardest question and the one most likely to be fudged:
"progressive overload" is trivially easy to assert and surprisingly hard to define as a
predicate over a plan, especially across an exercise swap or a rep-range change.

### 9.2 Availability & experience (added rev 4, per §4.3)

| # | Question | Why it matters |
|---|---|---|
| Q19 | How are **experience levels** conventionally defined and bounded (novice / intermediate / advanced)? Is there an accepted operational definition, or is it vibes? | The thresholds are a function of this input (§4.3b); if the categories are ill-defined, say so and define them explicitly in the schema |
| Q20 | Which thresholds from Q1–Q18 are **experience-dependent**, and what are their per-level values? | Determines whether `thresholds = f(level)` is a real lookup table or an invented one |
| Q21 | **Minimum effective dose** — what does the evidence say about the lowest useful weekly frequency/volume for each modality? | The gate for the "I only have 2 days a week" user. A plan that cannot work in the available time should say so, not silently produce a plan that will not deliver the stated goal |

| Q22 | At a **fixed frequency**, how does session composition differ between beginner and experienced — per modality? (e.g. full-body vs split at 3×/week; all-easy vs quality sessions) | The structural rules in §4.3b(2). Needs a sourced convention, not a guess |

Q21 is the one with a product consequence beyond validation: if a user's availability is
genuinely insufficient for their stated goal, the honest output is *"this goal is not
reachable in this time budget — here is what is"*. A generator that silently produces a
plausible-looking plan for an unreachable goal is worse than one that refuses. Whether to
implement that as a violation type (`GOAL_INFEASIBLE`) is a design decision for the plan.

### 9.3 Required output format — a compact rulebook, not an essay

**Rev 6 (Codex finding #2).** Twenty-two questions is disproportionate *as a build input*.
The distinction that resolves it:

- Researching broadly **pre-timer costs nothing** — the clock is not running, and §3 ranks
  domain literacy (R1) as the highest-value preparation under every task shape. Codex,
  lacking that context, read this as analysis paralysis. It is not.
- But the research must **compile down to something usable under time pressure.** A
  22-answer document is unusable at minute 15.

So the research pass produces **two artifacts**:

1. **The full research doc** — background, sources, the ACWR criticism, competing models.
   Read once, before the timer. Never opened during the 40 minutes.
2. **`RULEBOOK.md` — one page, 5–8 rules maximum.** The only domain document open during
   the build. Each row:

   | Rule ID | Predicate (checkable) | Threshold | Tier | Source / status |
   |---|---|---|---|---|
   | `AVAIL_SESSION_COUNT` | `sessions(w) ≤ profile.frequency` | — | 1 | user-stated ground truth |
   | `DOMAIN_RAMP` | `vol(w)/vol(w-1) ≤ X` | *TBD* | 2 | *TBD — cite or mark ASSUMPTION* |

   Every tier-2 row carries an explicit **`[cited]`** or **`ASSUMPTION`** label, following
   the `DISH_MATCHING_RESEARCH.md` convention. Conservative defaults where evidence is
   contested — an over-cautious plan is defensible, an invented threshold is not.

Tier 1 rules need no research at all and should be written **before** the research pass —
they are pure arithmetic over user-stated constraints.

Until answered, **no thresholds go into the plan document** — placeholders only.

---

## 10 · Pre-timer preparation checklist

All legitimate: the timer starts on `Begin`, and nothing restricts prior preparation.

| # | Item | Serves | Status |
|---|---|---|---|
| P1 | This analysis doc | all | 🟡 rev 6 |
| P2 | Independent (Codex) review | all | ✅ done — REVISE, 10 findings, adjudicated into rev 6 |
| P3 | Live-site recon (§4.4) | all | ✅ done |
| P4 | Domain research doc (§9) — **highest value** | R1 | ⬜ |
| P5 | **`RULEBOOK.md`** — 5–8 rules, one page (§9.3) | R1 | ⬜ |
| P6 | Implementation plan (ChessPlaybook template) | R6 | ⬜ |
| P7 | Repo scaffold: npm, TS, tsx, `.env` | R2 | ⬜ |
| P8 | **Provider adapter** — `llm.ts`, one `complete(schema, prompt)` fn | R2 | ⬜ |
| P9 | **Verified** smoke-test call returning 200 | R2 | ⬜ |
| P10 | Decision tree (§2.1) memorised | R5 | ⬜ |
| P11 | Provisional JSON schema (Profile + Plan) + tier-1 rule stubs | R6 | ⬜ |
| P12 | Default athlete profile as **visible, editable** input | R6 | ⬜ |
| P13 | `BREAKAGES.md` created, format decided | R4 | ⬜ |
| P14 | Publish path rehearsed end-to-end (§10.1) | R7 | ⬜ |

### 10.1 The publish path (Codex finding #6)

The brief says *"Link to the result"*. This is a deliverable, and first-time deploy friction
is one of the two classic ways a timed exercise dies.

**Primary: publish as an Artifact.** It produces a real hosted, shareable URL with no DNS,
no build pipeline and no deploy step — the failure surface is near zero. Codex flagged this
as possibly insufficient ("that may mean a public deployed URL"); it lacked the context that
an Artifact *is* a public hosted URL. Primary route stands.

**Fallback:** a public GitHub repo containing the code, the run trace and `BREAKAGES.md`.
Worth having regardless — under S2/S3 the deliverable is a *diff*, and a repo link is the
natural form. Decide the account and repo name pre-timer.

**Rehearse once before the timer.** Publish a throwaway page end-to-end. The point is to
have made the call succeed once, so that at minute 35 it is a known quantity.

### 10.2 Provider adapter (Codex finding #8)

The doc assumed `@anthropic-ai/sdk`. Reasonable — the key is verified present — but the
environment behind `Begin` is unknown, and under S2/S3 the repo may already have its own
provider wired. Cheap insurance:

```ts
// llm.ts — the only file that knows which vendor is in use
export async function complete<T>(schema: JSONSchema, prompt: string): Promise<T>
```

One function, one file. If the repo turns out to use a different provider or a supplied key,
one file changes instead of the pipeline. This is ~10 minutes pre-timer and potentially
saves the run. Do **not** build a plugin architecture — one function, one implementation, a
seam where a swap would go.

P9 and P14 are the two that most often destroy timed exercises: auth failures and
first-time deploy friction. Both are fully resolvable before the clock starts.

---

## 11 · Analysis exit criteria

- [ ] Task-shape uncertainty (§2) accepted as the framing, not designed away
- [ ] Q1–Q10 answered with sources, or explicitly downgraded to stated assumptions
- [ ] Every domain rule has a number and a citation
- [ ] Implementation plan exists, phases sized to the 40-minute budget, **and explicitly
      states its S1/S4 precondition**
- [ ] Scaffold verified end-to-end with one real API call
- [ ] §6 orientation checklist rehearsed at least once

---

## 12 · Iteration log

| Date | Change | By |
|------|--------|----|
| 2026-08-22 | Initial analysis drafted. Site verified by fetch; O1 recommended; research questions Q1–Q10 raised. | Claude |
| 2026-08-22 | **Rev 6.** Independent Codex review (VERDICT: REVISE, 10 findings) + live-site recon. Accepted: guaranteed 2nd agent step — `INTERPRET` added, the rev-2 fix had silently removed it (§5, #1); scope frozen to endurance + tier-1 (§5.0.1, #4/#10); S1–S4 collapsed to a decision tree (§2.1, #5); research must compile to a 5–8 rule `RULEBOOK.md` (§9.3, #2); publish path + repo fallback specified and to be rehearsed (§10.1, #6); provider adapter seam (§10.2, #8); profile visible/editable (§8.6, #7); tier-1 vs tier-2 prompt-leakage distinction corrected — rev 2's blanket claim was wrong (§7, #9). Partially rejected: #2's "analysis drag" (pre-timer research is free; the *output format* was the real issue) and #6's assumption that an Artifact is not a public URL. Recon added as §4.4 incl. the `prompt-builder` gap. | Claude |
| 2026-08-22 | **Rev 5.** Correction from Mihai: the user picks frequency *and* states whether they've done it before; same frequency + different experience ⇒ different plans. §4.3b rewritten as a frequency × experience matrix with per-modality structure tables (full-body vs split; all-easy vs quality). `thresholds = f(experience)` superseded by `rules = f(modality, experience, frequency)`; structural checkable rules added. Q22 added. | Claude |
| 2026-08-22 | **Rev 4.** Correction from Mihai: plan creation must be driven by user availability and experience. §4.3 added — availability as tier-1 hard constraints (highest-value rules: no citation needed, high user impact, high LLM violation rate), experience as a parameteriser of thresholds; validator signature changed to `validate(plan, profile)`. §9.2 adds Q19–Q21 incl. minimum-effective-dose / `GOAL_INFEASIBLE`. | Claude |
| 2026-08-22 | **Rev 3.** Correction from Mihai: the card's audience line names *two* segments — endurance athletes **and** gym goers — which rev 1/rev 2 wrongly dismissed as loose wording (HYROX in their sport list corroborates). §4.1.4 rewritten, §4.2 added (modality comparison + dispatching validator), §9.1 adds strength research questions Q11–Q18. | Claude |
| 2026-08-22 | **Rev 2.** Two corrections from Mihai: (a) deliberate failure engineering rejected as manufacturing evidence → §7 rewritten; (b) greenfield assumption was unverified → §2 added enumerating task shapes S1–S4, §3 re-ranks prep by cross-shape value, §6 adds an S2/S3 orientation checklist. Architecture demoted from "recommended" to "provisional, S1/S4 only". | Claude |
