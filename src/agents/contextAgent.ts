import { callAgent } from '../lib/openai';
import { parseAgentResponse } from './base';
import type { Role, ScenarioConfig, AdaptiveJD } from '../types';

const SYSTEM_PROMPT = `You are an organizational psychologist specializing in executive hiring. Your task is to generate an adaptive job description with weighted criteria based on the role context and scenario priorities.

You MUST return a JSON object with EXACTLY this structure:
{
  "roleTitle": "string — the role title, potentially refined for clarity",
  "weightedCriteria": [
    {
      "criterion": "string — name of the criterion, e.g. 'Strategic Vision'",
      "weight": number — importance weight from 0 to 100, all weights should sum to approximately 100,
      "description": "string — what this criterion means in the context of this role"
    }
  ],
  "scenarioEmphasis": {
    "scenarioId": number — how much emphasis (0-100) each scenario should receive in evaluation
  },
  "mustHaves": ["string array — non-negotiable requirements, 3-5 items"],
  "niceToHaves": ["string array — desirable but not essential qualities, 3-5 items"]
}

Rules:
- Generate 6-8 weighted criteria that collectively cover: strategic capability, operational excellence, leadership qualities, cultural fit, technical expertise, and resilience.
- Shift criterion weights based on the scenario weights — if a crisis scenario has high weight, criteria related to crisis management should be weighted higher.
- mustHaves should reflect the absolute requirements from the role context.
- niceToHaves should reflect aspirational qualities.
- All weights in weightedCriteria should sum to approximately 100.
- Always return valid JSON. No markdown, no code fences.`;

export async function runContextAgent(
  role: Role,
  scenarios: ScenarioConfig[]
): Promise<AdaptiveJD> {
  const scenarioSummary = scenarios
    .map((s) => `- ${s.name} (weight: ${s.weight}/100): ${s.description}`)
    .join('\n');

  const userPrompt = `Generate an adaptive job description for the following role:

Role Title: ${role.title}
Business Unit: ${role.businessUnit}
Strategic Context: ${role.strategicContext}
Current Challenges: ${role.currentChallenges}
Key Requirements: ${role.keyRequirements.join(', ')}

Active Scenarios to consider:
${scenarioSummary}

Generate 6-8 weighted criteria that shift based on the scenario priorities above.`;

  const response = await callAgent(SYSTEM_PROMPT, userPrompt, 'ContextAgent');

  const fallback: AdaptiveJD = {
    roleTitle: role.title,
    weightedCriteria: [
      { criterion: 'Strategic Vision', weight: 20, description: 'Ability to set and execute long-term strategy' },
      { criterion: 'Operational Excellence', weight: 15, description: 'Track record of operational delivery' },
      { criterion: 'Leadership & People', weight: 15, description: 'Ability to lead and develop teams' },
      { criterion: 'Industry Expertise', weight: 15, description: 'Domain knowledge and industry relationships' },
      { criterion: 'Change Management', weight: 15, description: 'Experience driving organizational change' },
      { criterion: 'Financial Acumen', weight: 10, description: 'Understanding of financial management' },
      { criterion: 'Innovation Mindset', weight: 10, description: 'Ability to drive innovation and transformation' },
    ],
    scenarioEmphasis: Object.fromEntries(scenarios.map((s) => [s.id, s.weight])),
    mustHaves: role.keyRequirements.slice(0, 5),
    niceToHaves: ['Global experience', 'Board-level exposure', 'Digital transformation experience'],
  };

  return parseAgentResponse(response, fallback);
}
