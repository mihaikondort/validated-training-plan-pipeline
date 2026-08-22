// Deterministic validator. ZERO LLM calls. Same plan in -> same violations out.
// Tier 1 = user-stated constraints (ground truth, no citation needed).
// Tier 2 = domain rules (each cited; see RULEBOOK.md).

const v = (tier, ruleId, week, observed, expected, note) => ({
  tier, ruleId, week, observed, expected, note,
});

export function validate(plan, profile) {
  const out = [];
  const weeks = plan.weeks ?? [];

  // ---------- TIER 1 — user-stated constraints ----------
  for (const w of weeks) {
    const s = w.sessions ?? [];

    if (profile.sessionsPerWeek != null && s.length > profile.sessionsPerWeek) {
      out.push(v(1, 'AVAIL_SESSION_COUNT', w.week, `${s.length} sessions`,
        `<= ${profile.sessionsPerWeek}`, 'User stated their weekly availability.'));
    }

    if (profile.maxSessionMinutes != null) {
      for (const x of s) {
        if (x.durationMin > profile.maxSessionMinutes) {
          out.push(v(1, 'AVAIL_DURATION', w.week, `${x.type} ${x.durationMin}min`,
            `<= ${profile.maxSessionMinutes}min`, 'Exceeds the time budget the user gave.'));
        }
      }
    }

    if (profile.availableDays?.length) {
      for (const x of s) {
        if (!profile.availableDays.includes(x.day)) {
          out.push(v(1, 'AVAIL_DAYS', w.week, x.day, profile.availableDays.join('/'),
            'Scheduled on a day the user is not available.'));
        }
      }
    }

    if (profile.equipment?.length) {
      const have = profile.equipment.map((e) => e.toLowerCase());
      for (const x of s) {
        for (const need of x.equipment ?? []) {
          const n = need.toLowerCase();
          if (n !== 'none' && n !== 'bodyweight' && !have.some((h) => h.includes(n) || n.includes(h))) {
            out.push(v(1, 'AVAIL_EQUIPMENT', w.week, `${x.type} needs "${need}"`,
              `one of: ${profile.equipment.join(', ')}`, 'User does not have this equipment.'));
          }
        }
      }
    }
  }

  // PROFILE_NO_INVENTION — guards the INTERPRET step.
  const nulls = ['modality', 'sessionsPerWeek', 'maxSessionMinutes', 'experience', 'goal']
    .filter((k) => profile[k] == null);
  if (nulls.length && !(profile.assumptionsMade ?? []).length) {
    out.push(v(1, 'PROFILE_NO_INVENTION', null, `null fields: ${nulls.join(', ')}`,
      'each null field declared in assumptionsMade',
      'Silently defaulted fields cannot be caught downstream: the plan is consistent with the WRONG profile.'));
  }

  // ---------- TIER 2 — endurance domain rules ----------
  if (profile.modality === 'endurance' || profile.modality === 'hybrid') {
    const vol = (w) => (w.sessions ?? []).reduce((a, b) => a + b.durationMin, 0);
    const longest = (w) => Math.max(0, ...(w.sessions ?? []).map((s) => s.durationMin));

    for (const w of weeks) {
      // END_LONG_SESSION_SHARE -- Daniels: long run <= ~30% of weekly volume. [cited]
      const total = vol(w);
      const lng = longest(w);
      if (total > 0 && lng / total > 0.30 + 1e-9) {
        out.push(v(2, 'END_LONG_SESSION_SHARE', w.week,
          `${((lng / total) * 100).toFixed(1)}% of weekly volume (${lng}min of ${total}min)`,
          `<= 30.0% (i.e. <= ${Math.floor(total * 0.30)}min)`,
          'Daniels: long run should not exceed 25-30% of weekly volume. [cited]'));
      }

      // END_EASY_SHARE -- floor, by SESSION COUNT (Seiler's own denominator). [cited]
      const s = w.sessions ?? [];
      if (s.length >= 3) {
        const easy = s.filter((x) => x.intensity === 'easy').length;
        if (easy / s.length < 0.75 - 1e-9) {
          out.push(v(2, 'END_EASY_SHARE', w.week,
            `${easy}/${s.length} easy (${Math.round((easy / s.length) * 100)}%)`, '>= 75% of sessions',
            'Polarized/pyramidal models agree on a large easy base. Counted by session, not time-in-zone. [cited]'));
        }
      }
    }

    // END_LONGEST_JUMP -- cap growth of the LONGEST session, not weekly volume.
    // The weekly "10% rule" failed an RCT (Buist/GRONORUN); the cohort evidence
    // supports capping the longest single session instead. [cited]
    for (let i = 1; i < weeks.length; i++) {
      const prevMax = Math.max(...weeks.slice(Math.max(0, i - 4), i).map(longest));
      const cur = longest(weeks[i]);
      if (prevMax > 0 && cur > prevMax * 1.10 + 1e-9) {
        out.push(v(2, 'END_LONGEST_JUMP', weeks[i].week, `${cur}min`,
          `<= ${Math.floor(prevMax * 1.10)}min (110% of ${prevMax}min)`,
          'Longest-session jump, per Nielsen cohort. NOT the unvalidated weekly-mileage rule. [cited]'));
      }
    }

    // END_TAPER -- best-evidenced rule in the domain. Bosquet 2007 + PLOS One 2023.
    // Volume down 41-60%, but intensity AND frequency MAINTAINED.
    if (profile.weeksUntilGoal && weeks.length >= 4) {
      const peak = Math.max(...weeks.map(vol));
      const final = weeks[weeks.length - 1];
      const drop = 1 - vol(final) / peak;
      if (drop < 0.41 || drop > 0.60) {
        // Give the repair step a NUMBER it can act on. "41-60% below peak" is unusable
        // without the peak, which lives in weeks the targeted repair never sees. (B2)
        out.push(v(2, 'END_TAPER', final.week,
          `${vol(final)}min total (${Math.round(drop * 100)}% below peak of ${peak}min)`,
          `total between ${Math.round(peak * 0.40)}min and ${Math.round(peak * 0.59)}min`,
          'Bosquet 2007 + PLOS One 2023: volume down 41-60%, intensity and frequency MAINTAINED. [confirmed]'));
      }
      // The classic LLM error: tapering frequency as well as volume.
      const modal = Math.round(weeks.slice(0, -2).reduce((a, w) => a + (w.sessions?.length ?? 0), 0) /
        Math.max(1, weeks.length - 2));
      if ((final.sessions?.length ?? 0) < modal) {
        out.push(v(2, 'END_TAPER_FREQUENCY', final.week, `${final.sessions.length} sessions`,
          `${modal} (frequency maintained)`,
          'Taper reduces VOLUME only. Intensity and frequency are maintained. [confirmed]'));
      }
    }
  }

  return out;
}

export function summarise(violations) {
  const t1 = violations.filter((x) => x.tier === 1).length;
  const t2 = violations.filter((x) => x.tier === 2).length;
  return `${violations.length} violation(s) — tier1(availability)=${t1}, tier2(domain)=${t2}`;
}
