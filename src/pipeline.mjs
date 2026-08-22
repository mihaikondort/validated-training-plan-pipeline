// Multi-step agentic workflow for aitrainingplan.app
//   INTERPRET (agent) -> GENERATE (agent) -> VALIDATE (pure code) -> REPAIR (agent) -> REPORT
//
// The point: step 3 is NOT an LLM. It is arithmetic over the plan and the user's stated
// constraints. Two models that agree can still both be wrong about arithmetic.

import fs from 'node:fs';
import Anthropic from '@anthropic-ai/sdk';
import { PROFILE_SCHEMA, PLAN_SCHEMA } from './schema.mjs';
import { validate, summarise } from './validate.mjs';

const KEY = fs.readFileSync(new URL('../.env', import.meta.url), 'utf8')
  .match(/ANTHROPIC_API_KEY=(.+)/)[1].trim();
const client = new Anthropic({ apiKey: KEY });
const MODEL = 'claude-sonnet-4-5-20250929';

const trace = [];
const log = (step, msg) => {
  const line = `[${new Date().toISOString().slice(11, 19)}] ${step}: ${msg}`;
  console.log(line);
  trace.push(line);
};

async function callTool(system, prompt, tool) {
  const r = await client.messages.create({
    model: MODEL,
    max_tokens: 8000,
    system,
    tools: [tool],
    tool_choice: { type: 'tool', name: tool.name },
    messages: [{ role: 'user', content: prompt }],
  });
  const block = r.content.find((c) => c.type === 'tool_use');
  if (!block) throw new Error(`no tool_use returned by ${tool.name}`);
  return block.input;
}

// ---- STEP 1: INTERPRET — free text -> normalised profile. Runs unconditionally.
async function interpret(rawRequest) {
  log('INTERPRET', 'parsing free-text request into a normalised profile');
  const profile = await callTool(
    'You normalise a training request into a structured athlete profile.\n' +
    'HARD RULE: if the user did not state something, the field is null and you list it in ' +
    'assumptionsMade. Never guess experience, frequency or duration. A silently defaulted ' +
    'field is indistinguishable from a stated one downstream.',
    `User request:\n"""${rawRequest}"""`,
    PROFILE_SCHEMA,
  );
  log('INTERPRET', `modality=${profile.modality} N=${profile.sessionsPerWeek} ` +
    `exp=${profile.experience} maxMin=${profile.maxSessionMinutes}`);
  if (profile.assumptionsMade?.length) {
    log('INTERPRET', `declared unknowns: ${profile.assumptionsMade.join(' | ')}`);
  }
  return profile;
}

// ---- STEP 2: GENERATE — profile -> plan. Runs unconditionally.
// Tier-1 constraints ARE given (the generator cannot satisfy what it was never told).
// Tier-2 numeric thresholds are NOT given — otherwise validation just checks that the
// model can copy a number back, rather than that the plan is sound.
async function generate(profile, weeks) {
  log('GENERATE', `requesting a ${weeks}-week plan`);
  const plan = await callTool(
    'You are an endurance coach. Build a periodised training plan.\n' +
    'Progress gradually, include recovery, and taper before the goal event.\n' +
    'Respect the athlete constraints exactly.',
    `Athlete profile:\n${JSON.stringify(profile, null, 2)}\n\n` +
    `Build ${weeks} weeks.\n` +
    `HARD CONSTRAINTS (stated by the athlete):\n` +
    `- at most ${profile.sessionsPerWeek} sessions per week\n` +
    `- no session longer than ${profile.maxSessionMinutes} minutes\n` +
    (profile.equipment?.length ? `- equipment available: ${profile.equipment.join(', ')}\n` : '') +
    (profile.constraints?.length ? `- constraints: ${profile.constraints.join(', ')}\n` : ''),
    PLAN_SCHEMA,
  );
  log('GENERATE', `${plan.weeks.length} weeks, ${plan.weeks.reduce((a, w) => a + w.sessions.length, 0)} sessions`);
  return plan;
}

// ---- STEP 4: REPAIR — targeted. Only the violating weeks go back.
async function repair(plan, profile, violations) {
  const bad = [...new Set(violations.map((v) => v.week).filter((w) => w != null))];
  log('REPAIR', `re-generating weeks ${bad.join(', ')} against ${violations.length} violation(s)`);
  const subset = { weeks: plan.weeks.filter((w) => bad.includes(w.week)) };
  // B2: repair edits only the flagged weeks, but must SEE the whole plan -- global rules
  // (taper) reference the peak week, which is not in the subset.
  const volumes = plan.weeks
    .map((w) => `week ${w.week}: ${w.sessions.reduce((a, s) => a + s.durationMin, 0)}min, ${w.sessions.length} sessions`)
    .join(String.fromCharCode(10));
  const fixed = await callTool(
    'You fix specific violations in a training plan. Change ONLY what is needed to clear ' +
    'the listed violations. Do not restructure weeks that were not flagged.',
    `Athlete constraints: at most ${profile.sessionsPerWeek} sessions/week, ` +
    `max ${profile.maxSessionMinutes} min per session.\n\n` +
    `WHOLE-PLAN CONTEXT (do not edit these, but reason with them):
${volumes}

` +
    `These weeks failed validation:\n${JSON.stringify(subset, null, 2)}\n\n` +
    `Violations:\n${violations.map((v) =>
      `- week ${v.week} [${v.ruleId}] observed ${v.observed}, required ${v.expected}. ${v.note}`).join('\n')}\n\n` +
    `Return corrected versions of ONLY these weeks. Some rules conflict: satisfy the ` +
    `explicit numeric target given in each violation, and keep session COUNT unchanged.`,
    PLAN_SCHEMA,
  );
  // Splice back. Re-validation is WHOLE-PLAN: a repaired week changes its neighbours'
  // week-over-week ratios, so per-week re-checking would miss new violations.
  const merged = { weeks: plan.weeks.map((w) => fixed.weeks.find((f) => f.week === w.week) ?? w) };
  return merged;
}

async function main() {
  const RAW = process.argv[2] ?? fs.readFileSync(new URL('../request.txt', import.meta.url), 'utf8');
  const WEEKS = 8;
  log('START', `raw request: ${JSON.stringify(RAW.trim())}`);

  const profile = await interpret(RAW);
  let plan = await generate(profile, WEEKS);

  const rounds = [];
  let violations = validate(plan, profile);
  log('VALIDATE', `round 1 -> ${summarise(violations)}`);
  violations.forEach((v) => log('VALIDATE', `  [${v.ruleId}] w${v.week}: ${v.observed} (need ${v.expected})`));
  rounds.push({ round: 1, violations });

  let round = 1;
  while (violations.length && round < 3) {
    round++;
    plan = await repair(plan, profile, violations);
    violations = validate(plan, profile); // whole-plan, deliberately
    log('VALIDATE', `round ${round} -> ${summarise(violations)}`);
    violations.forEach((v) => log('VALIDATE', `  [${v.ruleId}] w${v.week}: ${v.observed} (need ${v.expected})`));
    rounds.push({ round, violations });
  }

  const status = violations.length ? 'UNRESOLVED (published anyway, with residuals shown)' : 'CLEAN';
  log('DONE', `final status: ${status}`);

  fs.writeFileSync(new URL('../output/result.json', import.meta.url),
    JSON.stringify({ profile, plan, rounds, trace, status }, null, 2));
  log('DONE', 'wrote output/result.json');
}

main().catch((e) => { console.error('PIPELINE FAILED:', e.message); process.exit(1); });
