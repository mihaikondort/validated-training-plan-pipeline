// Tool schemas — force structured output instead of parsing prose.

export const PROFILE_SCHEMA = {
  name: 'emit_profile',
  description:
    'Emit the normalised athlete profile extracted from the user request. ' +
    'CRITICAL: any field the user did not state must be null. Never infer or default.',
  input_schema: {
    type: 'object',
    properties: {
      modality: { type: ['string', 'null'], enum: ['endurance', 'strength', 'hybrid', null] },
      sessionsPerWeek: { type: ['integer', 'null'], minimum: 1, maximum: 14 },
      availableDays: {
        type: ['array', 'null'],
        items: { type: 'string', enum: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] },
      },
      maxSessionMinutes: { type: ['integer', 'null'] },
      equipment: { type: ['array', 'null'], items: { type: 'string' } },
      experience: { type: ['string', 'null'], enum: ['novice', 'intermediate', 'advanced', null] },
      goal: { type: ['string', 'null'] },
      weeksUntilGoal: { type: ['integer', 'null'] },
      constraints: { type: ['array', 'null'], items: { type: 'string' } },
      assumptionsMade: {
        type: 'array',
        items: { type: 'string' },
        description: 'Every field left null, and why. Must be non-empty if any field is null.',
      },
    },
    required: ['modality', 'sessionsPerWeek', 'maxSessionMinutes', 'experience', 'goal', 'assumptionsMade'],
  },
};

export const PLAN_SCHEMA = {
  name: 'emit_plan',
  description: 'Emit the training plan.',
  input_schema: {
    type: 'object',
    properties: {
      weeks: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            week: { type: 'integer' },
            phase: { type: 'string' },
            sessions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  day: { type: 'string', enum: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] },
                  type: { type: 'string', description: 'e.g. easy run, intervals, long run' },
                  intensity: { type: 'string', enum: ['easy', 'moderate', 'hard'] },
                  durationMin: { type: 'integer' },
                  equipment: { type: 'array', items: { type: 'string' } },
                  notes: { type: 'string' },
                },
                required: ['day', 'type', 'intensity', 'durationMin'],
              },
            },
          },
          required: ['week', 'phase', 'sessions'],
        },
      },
    },
    required: ['weeks'],
  },
};
