# Endurance & Strength Training — Domain Research

**Status:** 🔬 Research (2026-08-22). Feeds [TRAINING_PLAN_PIPELINE_ANALYSIS.md](TRAINING_PLAN_PIPELINE_ANALYSIS.md) §9 (Q1–Q22).
**Compiled output:** [RULEBOOK.md](RULEBOOK.md) — the one-pager actually used during the timed build.
**Scope:** both modalities, per Mihai's instruction — endurance *and* strength.

> **Method note.** Sourced via a multi-angle web-research pass (9 searches across
> injury-load modelling, intensity distribution, tapering, resistance-training volume,
> proximity-to-failure, deloading, concurrent training, and programme structure). Claims are
> marked **[confirmed]** (primary source identified — peer-reviewed meta-analysis, RCT, or
> the originating paper) or **[cited]** (consistent secondary reporting, primary not read in
> full). Where a threshold is a *convention* rather than a finding, it is marked
> **[CONVENTION]** and must never be presented as evidence.

> **Read once, before the timer. Do not open during the 40 minutes** — use `RULEBOOK.md`.

---

## Executive summary — the five things that change the design

1. **ACWR's famous "sweet spot" is discredited.** Its authors' own critics filed a
   retraction request. Using `0.8–1.3` as an injury-risk threshold without caveat is the
   single most likely way to lose credibility with a domain owner. **(Q1)**
2. **The "10% weekly mileage rule" was never validated** — but a *different* 10% rule has
   real cohort support: don't increase your **longest single run** by >10% over the longest
   in the previous 30 days. Same number, different denominator, opposite evidentiary status.
   **(Q5)**
3. **The taper is the best-evidenced rule available** — 2 weeks, volume down 41–60%,
   intensity *and* frequency maintained. Replicated across two meta-analyses 16 years apart.
   Use it. **(Q7)**
4. **"80/20" is ambiguous until you state the denominator** — sessions or time-in-zone give
   different answers, and most elite observational data is *pyramidal*, not polarized, when
   quantified properly. **(Q6)**

For strength: the volume literature is strong, but **MEV/MAV/MRV is one author's framework**,
not settled science **(Q12)**, and **deloading is convention, not evidence** **(Q15)**.

**5. Frequency is free; volume is the constraint.** Once weekly volume is equated, frequency
has little effect on adaptation **(Q13)**. This is the finding that makes a *flexible* plan
defensible rather than a compromise: the user picks any `N` from 2 to 7, and the plan
distributes the required volume into it. No rule anywhere in `RULEBOOK.md` hardcodes a
frequency — where behaviour must change it changes by *band* (`N ≤ 3` / `N ≥ 4`). The
recurring "3 days/week" in the source literature is the most-*studied* case, not a
prescription.

---

# Part A — Endurance

## Q1 · ACWR — the band, and the criticism

**The band as originally published:** injury risk lowest at ACWR ≈ **0.8–1.3**, rising
sharply above ~1.5 and dramatically beyond 2.0. This is the widely reproduced "sweet spot"
figure. **[cited]**

**The criticism is severe and should be treated as decisive.** Impellizzeri et al. (2020),
*Acute:Chronic Workload Ratio: Conceptual Issues and Fundamental Pitfalls*, IJSPP 15(6):907
identifies **[confirmed]**:

- **Mathematical coupling** — the acute period is contained within the chronic period, so
  the two terms are not independent; correlation is partly an artefact of construction.
- **Confounding bias**, and known problems with **ratio data** generally.
- **Unrecognised assumptions** undermining its use as a causal prognostic factor.
- No study has properly estimated **causal** effects — so manipulating ACWR to change injury
  rates "remains conjecture and an overinterpretation of available data".

A companion paper, *The acute-chronic workload ratio-injury figure and its 'sweet spot' are
flawed*, goes further **[confirmed]**:

- The figure **bucketed continuous data**, manufacturing artificial thresholds.
- **When outliers were removed and the data treated as continuous, the relationship
  disappeared.**
- The authors **submitted a request for retraction or errata corrige to BJSM**.

Corroborating from a different direction: Nielsen's large running cohort found ACWR had
**little to no predictive value** for running injury (see Q5). **[cited]**

> ### Design consequence
> ACWR is aitrainingplan.app's *headline* metric — they ship a `training-load` calculator
> and name ACWR in their marketing. So:
> - **Do** compute and display it — it is their vocabulary, and a user expects it.
> - **Do not** validate against `0.8–1.3` as though it predicts injury. That is the trap.
> - **Do** label it: *"ACWR shown as a load-progression indicator. The 0.8–1.3 'sweet spot'
>   is contested — Impellizzeri et al. (2020) identify mathematical coupling and have
>   requested retraction of the underlying figure. Not used here as an injury-risk claim."*
>
> Knowing this and saying so is a *stronger* signal than silently using the number — it
> demonstrates the domain was read critically rather than scraped. It is also the single
> most likely thing to come up in conversation with a founder who works in this space daily.

## Q2 · Rolling vs exponentially-weighted ACWR

Williams et al. (2017), BJSM: EWMA assigns decaying weight to older loads and was **more
sensitive** at detecting elevated injury likelihood than rolling averages; the variance in
injury explained (R²) was significantly greater with EWMA. **[confirmed]** A later systematic
review comparing the two models concurs that EWMA is the more suitable measure and that
future research should focus there. **[cited]**

**Consequence:** if ACWR is computed at all, use **EWMA**. But note this sits *underneath*
the Q1 critique — a more sensitive version of a contested construct is still contested.
Rolling averages are simpler and adequate for display purposes.

## Q3 · TSS — definition

`TSS = (duration_sec × NP × IF) / (FTP × 3600) × 100`, equivalently
`duration × NP × IF²`, normalised so that **one hour at FTP = 100 TSS**. **[cited]**
(NP = normalised power, IF = intensity factor = NP/FTP.)

**Consequence:** TSS is power-based and cycling-native. For a generated *plan* (no power
files, no completed activities) the honest move is a **duration × intensity-factor
approximation** with the approximation stated, or a session-RPE surrogate — not to imply a
precision the inputs cannot support. **Flag as an explicit assumption in the output.**

## Q4 · CTL / ATL / TSB

Descended from **Banister's impulse-response model** (1970s): performance = a slow-building
positive (fitness) minus a faster-building negative (fatigue). **[cited]**

| Metric | Meaning | Time constant | Formula |
|---|---|---|---|
| **CTL** | "Fitness" | ~**42 days** | EWMA of daily TSS |
| **ATL** | "Fatigue" | ~**7 days** | `ATL_today = ATL_yest + (TSS_today − ATL_yest)/7` |
| **TSB** | "Form"/freshness | — | `CTL − ATL` |

**[confirmed]** for the 42/7 constants and the TSB identity.

**Consequence:** cheap and correct to implement — a single EWMA function parameterised by
time constant, run twice. **But** its inputs are TSS values that are themselves approximated
(Q3), so a rendered chart carries compounding assumptions. Analysis §5.0.1 already cuts this
unless time remains; the research supports that call.

## Q5 · The "10% rule" — folklore, with a real rule hiding behind it

**The weekly-mileage version is not evidence-based.** **[confirmed]**

- It has **no landmark study**; it emerged from coaching consensus and was popularised in
  1980s running books. It was never validated in a peer-reviewed trial.
- **Buist et al. (2008)** (the GRONORUN RCT) tested it directly in novice runners and found
  **no significant difference in injury rates** between a 10%-graded programme and a less
  structured one.

**But a differently-scoped 10% rule has cohort support.** **[cited]** Nielsen et al.'s
18-month cohort found significantly higher overuse-injury risk when runners increased the
length of a **single run** by >10% relative to their **longest run in the previous 30 days**
— while week-to-week mileage change *and ACWR* showed little to no predictive value.

> ### Design consequence — this is the most useful finding in Part A
> The naive implementation (`weeklyVolume(w) / weeklyVolume(w-1) ≤ 1.10`) validates against
> a rule that a randomised trial failed to support. The defensible implementation is:
>
> ```
> longestRun(week w) ≤ 1.10 × max(longestRun over previous 30 days)
> ```
>
> Same headline number, different denominator, and the evidence points the other way. Being
> able to explain *why* the second is the right one is exactly the kind of thing that
> separates having read the domain from having pattern-matched it.

## Q6 · Polarized 80/20 — and the denominator problem

**Definitions** (3-zone model, Z1 below LT1, Z2 between, Z3 above LT2): **[cited]**

- **Polarized:** Z1 > Z3 > Z2 — most easy, meaningful hard, little moderate. The "80/20"
  shorthand: ~80% low intensity, ~20% high.
- **Pyramidal:** Z1 > Z2 > Z3 — most easy, then moderate, least hard.
- **Threshold:** concentrated in Z2.

**The denominator is genuinely ambiguous and it changes the answer.** **[confirmed]**

- **Seiler classifies by *session*** — a workout is "hard" or "easy" as a whole unit.
- **Many studies use *time in zone*** (HR-based) instead, sometimes counting only the
  interval duration for Z3 work.
- These are not interchangeable. A session with a 20-minute Z3 interval set inside a
  60-minute run is one hard *session* but only ~33% Z3 *time*.

**Also worth knowing:** most observational studies of elite athletes show **pyramidal**
rather than polarized distributions "when training intensity is classified and quantified
appropriately", and controlled comparisons have not established polarized superiority —
e.g. an 11-week study in national-elite rowers found polarized **not superior** to pyramidal,
and a 16-week study in well-trained runners compared the two directly. **[cited]**

> ### Design consequence
> - **State the denominator in the rule name and in the output.** `EASY_SESSION_SHARE`
>   (by session count) is unambiguous and matches Seiler's own framing; "80/20" alone is not
>   a specification.
> - **Do not assert polarized is optimal.** Frame the rule as *"most sessions easy"* — which
>   both polarized and pyramidal agree on — rather than as an 80/20 mandate. The two models
>   differ in the Z2/Z3 split, not in the ~80% easy base.
> - Use a **floor, not a band**: `easy sessions ≥ 75–80% of sessions`. A floor is defensible
>   under both models; an exact 80/20 target is not.

## Q7 · Taper — the best-evidenced rule in the whole domain

**Bosquet et al. (2007) meta-analysis** — the optimal strategy is: **[confirmed]**

- Duration **~2 weeks**
- Training **volume reduced 41–60%**, exponentially/progressively
- **Intensity maintained** — do not go easy
- **Frequency maintained** — do not cut sessions
- Mean performance improvement **~2.2%**

**Independently replicated.** A 2023 systematic review and meta-analysis in PLOS One
(*Effects of tapering on performance in endurance athletes*) found a taper reducing volume
**41–60%** while **maintaining intensity and frequency**, lasting **≤21 days**, using
progressive or step tapering, significantly improved time-trial performance. **[confirmed]**

> ### Design consequence
> This is the rule to lead with. Two independent meta-analyses 16 years apart converge on
> the same numbers, and — importantly — the rule is **structural**, so it is checkable
> without needing accurate TSS: count sessions, sum durations, compare intensity
> distribution across the final two weeks vs the preceding block.
>
> It also catches a **classic LLM failure**: models routinely generate a taper that reduces
> *everything* — volume, intensity and frequency together — which the evidence specifically
> contradicts. This is a real, non-manufactured breakage likely to appear in round one.

## Q8 · Long-run share of weekly volume

**Jack Daniels: the long run should never exceed 25–30% of weekly mileage** — for any race
distance from 5K to marathon — with an additional **2:30–3:00 hour time cap**, beyond which
he holds there is no physiological benefit and elevated injury/burnout risk. **[cited]**
Broader coaching consensus puts it at **20–30%**. **[cited]**

**Consequence:** implement as `longRun ≤ 0.30 × weeklyVolume`, attributed to Daniels, with
the time cap as a second predicate. Well-sourced, trivially checkable, and another common
LLM error — models like to prescribe a 20-mile long run to someone running 30 miles a week.

## Q9 · Named endurance methodologies

Identified and attributable **[cited]**: **Daniels** (*Daniels' Running Formula* — VDOT,
zone prescriptions, the ≤30% long-run and "Equilibrium Method" mileage progression),
**Lydiard** (aerobic base → hills → anaerobic → sharpening periodization), **Pfitzinger**
(*Advanced Marathoning* — medium-long runs, higher mileage over fewer days), **Seiler**
(polarized model, 3-zone), **Friel** (*Triathlete's Training Bible* — periodization for
multisport), **80/20 Endurance** (Fitzgerald).

**Consequence:** cite Daniels for the long-run rule and Seiler for intensity distribution.
Naming a methodology converts an arbitrary threshold into an attributable convention.

## Q10 · Zone models — *partially answered*

Confirmed: the **3-zone model** (Z1 < LT1, Z2 between LT1–LT2, Z3 > LT2) is the model used
in the polarized/pyramidal literature and is anchored to physiological thresholds.
**[confirmed]** 5-zone (Daniels: Easy/Marathon/Threshold/Interval/Repetition) and 7-zone
(Coggan power) models exist and are widely used commercially. **[cited]**

**Gap:** the research pass did not resolve the exact 5- vs 7-zone boundary definitions.

**Consequence:** use the **3-zone model** in the schema. It is the one the intensity-
distribution evidence is expressed in, it is the simplest to validate against, and it avoids
the unresolved gap. Map to a 5-zone display later if wanted.

---

# Part B — Strength

## Q11 · Weekly hard sets per muscle group

**Pelland et al., *The Resistance Training Dose Response: Meta-Regressions Exploring the
Effects of Weekly Volume and Frequency on Muscle Hypertrophy and Strength Gains*** — Sports
Medicine (2025; preprint 2024), **67 studies, 2,058 subjects**. Described as the most
comprehensive meta-analysis to date. **[confirmed]**

- More volume → more hypertrophy and strength, but with **clear diminishing returns**,
  especially for strength.
- Estimated **+0.24% hypertrophy per additional set** (95% CrI 0.15–0.33) at the average
  **fractional** weekly volume of **12.25 sets**.
- **Fractional counting matters** — distinguishing *direct* from *indirect* sets is
  "essential for predicting adaptations". A chin-up is a direct back set and a fractional
  biceps set.

**Consequence:** a defensible rule is a broad band per muscle group per week with the
diminishing-returns caveat, **not** a precise optimum. Note the counting method explicitly —
whether a rule counts direct-only or fractional sets changes the number materially, and an
unstated counting method makes the threshold meaningless.

## Q12 · MEV / MAV / MRV — a named framework, not established science

**Origin: Dr Mike Israetel / Renaissance Periodization.** MV (maintenance) < MEV (minimum
effective) < MAV (maximum adaptive) < MRV (maximum recoverable). MAV commonly quoted as
**12–20 sets/muscle/week** for trained lifters. **[cited]**

**Status: contested.** The framework is a *programming model* built on top of the
dose-response literature, not a directly validated construct — the specific landmark values
are practitioner estimates. It has been publicly debated (the Israetel–McDonald volume
debate), with criticism centred on whether the underlying studies support definitive set
counts and thresholds. **[cited]**

> ### Design consequence
> This is exactly the trap the analysis doc's §8.4 invariant was written for. MEV/MAV/MRV
> **looks** like science — it has acronyms, tiers and numbers — and is widely repeated as
> though settled. Presenting `MRV = 20 sets` as fact to someone who follows this field would
> be a visible error.
>
> Correct handling: cite it as **"Renaissance Periodization's volume-landmark model
> (Israetel)"** — a named methodology, deliberately, in the same way Daniels is cited for the
> long-run rule. Named convention: defensible. Presented as evidence: not.

## Q13 · Frequency, when volume is equated

**Frequency has little impact on hypertrophy once weekly volume is equated** (Pelland et al.,
same meta-regression). **[confirmed]** Corroborated in the programme-structure literature:
3×/week full-body produces similar growth to higher-frequency splits at matched volume.
**[cited]**

> ### Design consequence — this is the strength segment's most useful finding
> **Frequency is therefore free to be set by the user's availability**, which is precisely
> what analysis §4.3 argues. The evidence says: hit the weekly volume, distribute it however
> the schedule allows. A validator can enforce *weekly volume* and let *frequency* follow
> the constraint the user stated, with no evidentiary conflict. Endurance has no equally
> clean equivalent.

## Q14 · RPE / RIR and proximity to failure

Refalo et al. (2024), meta-regressions on estimated proximity to failure: **[confirmed]**

- **Hypertrophy** increases as sets are taken closer to failure — but the **marginal benefit
  is small beyond ~2 RIR**.
- **Strength is essentially unaffected by RIR** — in all best-fit models the confidence
  intervals for the RIR slope **contained the null**.
- Practical synthesis: stopping **1–3 reps short of failure** captures nearly all the growth
  at substantially lower recovery cost. **[cited]**

**Consequence:** `RIR ∈ [0,3]` is a defensible prescription band, with **1–3 RIR** the
default. Also a genuine schema requirement: a strength plan without an intensity field
(RIR/%1RM) is underspecified — "3×10 squat" does not determine the stimulus.

## Q15 · Deload — convention, not evidence

**The evidence is limited and equivocal.** **[confirmed]**

- Practice is documented mainly through **surveys** of strength/physique athletes and S&C
  coaches (Bell et al.), describing what people *do*, not what works.
- Athletes deload to preserve energy, dissipate fatigue and prepare for the next block —
  but most surveyed **felt they could have continued progressing without deloading**.
- Evidence directly comparing deloading to training cessation is "highly limited"; one study
  found **no difference** in squat velocity or vastus lateralis thickness between deload and
  cessation groups.
- A one-week deload study (PeerJ) and further RCTs are only now appearing.

**Consequence:** a `DELOAD_CADENCE` rule (e.g. every 4–6 weeks) must be labelled
**[CONVENTION]**. Recommending a deload is reasonable practice; asserting it is
evidence-based is not. Contrast with the endurance taper (Q7), which *is* well-evidenced —
a nice illustration that superficially similar rules can have very different evidentiary
standing.

## Q16 · The interference effect

**Wilson et al. (2012) meta-analysis**, 21 studies: **[confirmed]**

- **Small-to-moderate impairment of lower-body strength and power** when aerobic training is
  added to resistance training.
- **Hypertrophy was not significantly affected.**
- **Running interferes more than cycling** — plausibly via eccentric-contraction muscle
  damage.
- Worst when performed **same-day without adequate recovery**.

**Separation:** after high-intensity endurance work, **AMPK stays elevated ≥3 hours**, so an
endurance→strength sequence wants **≥3 h** separation; **6+ h largely eliminates** the
problem. **[cited]**

**Counterweight:** Schumann et al. (43 studies) found that regardless of aerobic type,
frequency, training status, age or mode, **concurrent training with different sequences did
not interfere** with hypertrophy or maximal strength. **[cited]** So the modern reading is
that the effect is **real but smaller and more conditional** than the older literature
implied.

**Consequence:** for a hybrid/HYROX rule set — same-day endurance and strength should be
separated by ≥3 h (ideally 6), and hard lower-body strength work should not directly follow
hard running. Given §5.0.1 defers hybrid, capture this as a **named unimplemented rule**.

## Q17 · Operationalising "progressive overload" — *the hard one*

No single accepted operational definition was found; in practice overload is progressed
through **load, reps, sets, or proximity to failure**, and the aggregate is often expressed
as **tonnage** (sets × reps × load) or **estimated 1RM**. **[cited]**

**Why it resists a clean predicate** — and this is worth stating plainly rather than
papering over:

- **Tonnage is confounded by rep range.** 3×10 @ 60kg (1,800 kg) "beats" 5×3 @ 100kg
  (1,500 kg) on tonnage while being the easier session.
- **Estimated 1RM** normalises across rep ranges but is only valid at low rep counts and
  degrades badly above ~10 reps.
- **Exercise swaps break comparability entirely** — no defensible way to compare a leg-press
  progression to a back-squat progression.
- **Deloads are deliberate regressions**, so strict monotonicity is wrong by construction.

**Consequence:** the honest implementation is a **narrow, stated predicate**:

```
For a FIXED exercise, across consecutive non-deload weeks:
  est1RM(w) ≥ est1RM(w-1)     — using Epley, and only where reps ≤ 10
```

…with the limitations declared in the output. **This is a good thing to have found**, not a
weakness — "here is why the obvious metric is wrong, here is the narrower one I can actually
defend, here is what it does not cover" is precisely the reasoning a senior engineering
assessment is looking for. Do not silently ship `tonnage(w) > tonnage(w-1)`.

## Q18 · Named strength methodologies

**[cited]**: **5/3/1** (Wendler — percentage-based monthly waves), **Starting Strength**
(Rippetoe — novice linear progression, session-to-session), **Renaissance Periodization**
(Israetel — volume landmarks, mesocycle accumulation → deload), **Juggernaut** (Chad Wesley
Smith), plus classical **block / undulating / linear** periodization models.

**Consequence:** for a novice strength plan, **Starting Strength-style linear progression**
is the attributable convention; for an intermediate hypertrophy block, **RP-style
accumulation to a deload**. Cite by name.

---

# Part C — Experience, availability, and minimum dose

## Q19 · Experience-level definitions

The commonly used taxonomy **[cited]**:

| Level | Convention | Structural implication |
|---|---|---|
| **Novice / beginner** | 0–1 year consistent training | Full-body 3×/week; linear progression |
| **Intermediate** | 1–3 years | Upper/lower or PPL at 4+ days |
| **Advanced** | 3+ years | Higher volume, specialised splits or high-frequency full-body |

**Status: convention, not a validated taxonomy.** **[CONVENTION]** Time-served is a poor
proxy — training *quality* and proximity to genetic ceiling matter more, and no accepted
operational definition emerged.

> ### Design consequence
> Since the categories are not rigorously defined, the schema must **define them explicitly
> at the point of use** rather than assuming shared meaning. Better still, ask the user the
> question their answer can actually support — *"have you done this before?"* — as Mihai
> framed it, rather than demanding a self-assessed expertise label users are known to
> mis-report in both directions.

## Q20 · Which thresholds are experience-dependent

| Threshold | Experience-dependent? | Notes |
|---|---|---|
| Taper protocol (Q7) | **No** | Meta-analytic values not stratified by level |
| Long-run ≤30% (Q8) | **No** | Daniels applies it across distances and levels |
| Longest-run +10% (Q5) | **No** | Cohort finding; novice-heavy sample |
| Easy-session share (Q6) | Weakly | Direction consistent across levels |
| Weekly hard sets (Q11) | **Yes** | Diminishing-returns curve position differs |
| Programme structure (Q22) | **Yes — strongly** | Full-body vs split; linear vs periodized |
| RIR (Q14) | Mildly | Novices estimate RIR poorly — a real caveat |

> ### Consequence — this refines analysis §4.3b
> The research does **not** support a rich per-level threshold lookup table; most
> well-evidenced endurance thresholds are **not** stratified by experience. What *is*
> strongly experience-dependent is **plan structure** (Q22) — which is exactly the point
> Mihai made in rev 5, and it is now confirmed from the other direction: `rules =
> f(modality, experience, frequency)` is right, but the experience term mostly changes
> **structure**, not **numbers**. Building an invented per-level threshold table would be
> fabrication.

## Q21 · Minimum effective dose

**Partially answered.** Strength: **frequency is not the constraint** — weekly volume is, and
it can be distributed freely (Q13), so even 2 days/week can deliver meaningful volume.
**[confirmed]** Endurance: no clean threshold surfaced. *(Note: aitrainingplan.app ships a
`minimum-weekly-mileage` calculator — they have taken a position on this; worth reading if
time allows.)*

**Consequence:** a hard `GOAL_INFEASIBLE` gate cannot be defensibly numeric on this
evidence. Implement it as a **warning with stated reasoning** ("a first marathon on 2
sessions/week is outside the range these rules were derived from"), not a hard failure with
an invented threshold.

## Q22 · Same frequency, different experience — the structural difference

**Confirmed for strength.** **[cited]**

- **Beginners should almost always start with 3-day full-body** — more frequent practice of
  compound movements accelerates neuromuscular coordination; "harder to mess up".
- **Intermediates at 4+ days** move to upper/lower or PPL, allowing higher volume per muscle.
- **Advanced** use specialised splits *or* high-frequency full-body.
- At **matched volume**, 3× full-body ≈ higher-frequency splits for growth (Q13) — so the
  beginner recommendation is driven by **skill acquisition and simplicity**, not a volume
  advantage. Beginners typically gain 2–4 kg of muscle in the first 12 weeks on 3 days/week.

**Endurance** structural difference is well-supported in principle by Q6 (base of easy work)
and Q7/Q8, though no single source stratified session composition by level.

> ### Consequence
> **Mihai's rev-5 point is confirmed for strength and directionally supported for
> endurance.** The checkable structural rules are:
> - `BEGINNER_3X_FULL_BODY` — a novice strength plan at ≤3 days/week uses full-body
>   sessions, not a split. **[cited]**
> - `BEGINNER_INTENSITY_DEFERRED` — a novice endurance plan keeps early weeks predominantly
>   easy. **[CONVENTION]** — directionally supported, not precisely sourced. Label honestly.

---

## Sources

**Endurance — load & injury**
- Impellizzeri et al. (2020), *Acute:Chronic Workload Ratio: Conceptual Issues and Fundamental Pitfalls*, IJSPP 15(6):907 — [humankinetics](https://journals.humankinetics.com/downloadpdf/journals/ijspp/15/6/article-p907.xml) · [PMC7485291](https://pmc.ncbi.nlm.nih.gov/articles/PMC7485291)
- Impellizzeri et al., *The acute-chronic workload ratio-injury figure and its 'sweet spot' are flawed* — [Semantic Scholar](https://www.semanticscholar.org/paper/d9f17d9d6cbd2c0195209fa2f5dc23af6fb97d61)
- [Has the Acute:Chronic Workload Ratio Been Debunked?](https://www.globalperformanceinsights.com/post/has-the-acute-chronic-workload-ratio-been-debunked)
- Williams et al. (2017), EWMA vs rolling ACWR — [PubMed 28003238](https://pubmed.ncbi.nlm.nih.gov/28003238/)
- Buist et al. / GRONORUN RCT — [PMC1821023](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC1821023/)
- Nielsen cohort, longest-run increase — [marathonhandbook](https://marathonhandbook.com/the-10-rule-new-study-suggests-weve-been-doing-it-wrong-this-whole-time/) · [runlongrunhealthy](https://runlongrunhealthy.substack.com/p/the-new-10-rule-the-1-predictor-of)

**Endurance — load modelling, intensity, taper**
- [TrainingPeaks PMC / CTL-ATL-TSB explained](https://www.paincave.io/blog/ctl-atl-tsb-explained) · [FasCat](https://fascatcoaching.com/blogs/training-tips/performance-manager-chart/) · [Fellrnr, Modeling Human Performance](https://fellrnr.com/wiki/Modeling_Human_Performance)
- Bosquet et al. (2007), taper meta-analysis — [Semantic Scholar](https://www.semanticscholar.org/paper/a41517ab5fa06b92568b861e2b1aa32b3003d214)
- *Effects of tapering on performance in endurance athletes* (2023), PLOS One — [journal](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0282838) · [PMC10171681](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10171681/)
- [Training intensity distribution guide](https://www.trainingzones.io/en/guides/training-intensity-distribution) · [Polarized vs pyramidal, TrainingPeaks](https://www.trainingpeaks.com/coach-blog/polarized-pyramidal-training-which-is-better/) · [Running Explained](https://www.runningexplained.com/post/training-intensity-distribution)
- Polarized not superior in elite rowers — [PMC5539230](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5539230/); 16-week runners study — [PMC9299127](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9299127/)
- Long-run share (Daniels ≤25–30%) — [Strength Running](https://strengthrunning.com/2016/02/how-long-should-my-long-run-be-relative-to-my-weekly-mileage/) · [Trail Runner](https://www.trailrunnermag.com/training/mastering-the-long-run/)

**Strength**
- Pelland et al., *The Resistance Training Dose Response*, Sports Medicine — [Springer](https://link.springer.com/article/10.1007/s40279-025-02344-w) · [PubMed 41343037](https://pubmed.ncbi.nlm.nih.gov/41343037/) · [SportRxiv](https://sportrxiv.org/index.php/server/preprint/view/460)
- Schoenfeld et al. (2016), volume dose-response — [PubMed 27433992](https://pubmed.ncbi.nlm.nih.gov/27433992/)
- Refalo et al. (2024), proximity to failure meta-regressions — [PubMed 38970765](https://pubmed.ncbi.nlm.nih.gov/38970765/) · [SportRxiv](https://sportrxiv.org/index.php/server/preprint/view/295)
- Proximity-to-failure systematic review — [PubMed 36334240](https://pubmed.ncbi.nlm.nih.gov/36334240/)
- Deloading survey (Bell et al.) — [Sports Medicine Open](https://link.springer.com/article/10.1186/s40798-024-00691-y) · [S&C coaches survey, PubMed 39446750](https://pubmed.ncbi.nlm.nih.gov/39446750/) · [PeerJ one-week deload](https://peerj.com/articles/16777/)
- Wilson et al. (2012), concurrent training meta-analysis — [ResearchGate](https://www.researchgate.net/publication/51719597) · [Stronger by Science](https://www.strongerbyscience.com/research-spotlight-interference-effect/)
- Concurrent training sequences, semi-systematic review (2025) — [Frontiers](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2025.1692399/full)
- Volume landmarks (MEV/MAV/MRV) — [RP overview](https://arvo.guru/resources/methods/rp-training) · [Israetel–McDonald debate](https://bodyrecomposition.com/announcements/debriefing-the-mike-israetel-debate)
- Full-body vs split by level — [Hevy](https://www.hevyapp.com/full-body-workout-vs-split/) · [MuscleEvo](https://muscleevo.net/full-body-vs-split-routine/)

---

## Iteration log

| Date | Change | By |
|------|--------|----|
| 2026-08-22 | Clarification from Mihai: 3×/week is illustrative only — the plan must be flexible across frequencies. Confirmed compatible with Q13 (frequency free when volume equated); executive summary point 5 added; `RULEBOOK.md` written fully parametric in `N` (2–7) with band-based rules only. | Claude |
| 2026-08-22 | Initial research pass. 9 multi-angle searches; Q1–Q22 answered (Q10, Q21 partial). Key findings: ACWR sweet spot discredited w/ retraction request; 10% weekly rule unvalidated but longest-run variant supported; taper best-evidenced rule; 80/20 denominator ambiguity; MEV/MAV/MRV is a named model not evidence; deload is convention; frequency free when volume equated. | Claude |
