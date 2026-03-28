import { callAgent } from '../lib/openai';
import { parseAgentResponse } from './base';
import type { Role, ScenarioConfig, LeadershipArchetype } from '../types';
import type { BenchmarkProfile } from '../types/precision';

const SYSTEM_PROMPT = `You are a talent strategy advisor. Define the ideal candidate benchmark profile for a role.

You MUST return a JSON object with EXACTLY this structure:
{
  "roleTitle": "string",
  "idealScores": {
    "fit": number — minimum acceptable fit score 0-100,
    "leadership": number — minimum acceptable leadership score 0-100,
    "scenario": number — minimum acceptable scenario resilience 0-100,
    "teamFit": number — minimum acceptable team fit 0-100
  },
  "idealArchetype": "Visionary" | "Operator" | "Diplomat" | "Disruptor" | "Stabilizer",
  "mustHaveTraits": ["string array — 3-5 non-negotiable traits"],
  "gapThresholds": {
    "fit": number — score below this = critical gap,
    "leadership": number — score below this = critical gap,
    "scenario": number — score below this = critical gap,
    "teamFit": number — score below this = critical gap
  }
}

Rules:
- idealScores should be realistic targets (70-85 range typically)
- gapThresholds should be below idealScores (typically 10-15 points lower)
- idealArchetype should reflect what leadership style best fits the role context
- Always return valid JSON. No markdown, no code fences.`;

export async function runBenchmarkGeneration(
  role: Role,
  scenarios: ScenarioConfig[]
): Promise<BenchmarkProfile> {
  const userPrompt = `Define the ideal candidate benchmark for this role.

Role: ${role.title}
Business Unit: ${role.businessUnit}
Strategic Context: ${role.strategicContext}
Current Challenges: ${role.currentChallenges}
Key Requirements: ${role.keyRequirements.join(', ')}

Priority Scenarios: ${scenarios
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 2)
    .map((s) => `${s.name} (${s.weight}%)`)
    .join(', ')}

Define realistic benchmark scores and the ideal leadership archetype for this specific role.`;

  const response = await callAgent(SYSTEM_PROMPT, userPrompt, 'BenchmarkAgent');

  const fallback: BenchmarkProfile = {
    roleTitle: role.title,
    idealScores: { fit: 75, leadership: 72, scenario: 70, teamFit: 68 },
    idealArchetype: 'Operator' as LeadershipArchetype,
    mustHaveTraits: role.keyRequirements.slice(0, 4),
    gapThresholds: { fit: 60, leadership: 58, scenario: 55, teamFit: 52 },
  };

  return parseAgentResponse<BenchmarkProfile>(response, fallback);
}
