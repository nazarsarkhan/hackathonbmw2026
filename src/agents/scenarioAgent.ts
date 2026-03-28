import { callAgent } from '../lib/openai';
import { parseAgentResponse, formatCandidateContext } from './base';
import type { Candidate, ScenarioConfig, ScenarioAssessment, ScenarioForecast } from '../types';

const SYSTEM_PROMPT = `You are a strategic scenario planner specializing in executive performance forecasting. Predict how a candidate would perform under each crisis or strategic scenario.

You MUST return a JSON object with EXACTLY this structure:
{
  "candidateId": "string — the candidate's ID (provided in the prompt)",
  "forecasts": [
    {
      "scenarioId": "string — the scenario ID (provided in the prompt)",
      "scenarioName": "string — name of the scenario",
      "performanceScore": number — predicted performance score from 0 to 100,
      "confidence": number — confidence in this prediction from 0 to 1,
      "narrative": "string — 2-3 sentence narrative explaining how this candidate would likely handle this scenario",
      "keyStrengths": ["string array — 2-3 strengths this candidate brings to this scenario"],
      "keyRisks": ["string array — 2-3 risks or weaknesses in this scenario"]
    }
  ],
  "overallResilience": number — overall resilience score from 0 to 100, reflecting how adaptable this candidate is across all scenarios
}

Rules:
- Create one forecast per scenario provided.
- Base predictions on the candidate's track record, skills, and leadership indicators.
- Narratives should be specific and actionable, not generic.
- overallResilience should reflect cross-scenario adaptability, not just average performance.
- Higher confidence when the candidate has direct experience with similar situations.
- Always return valid JSON. No markdown, no code fences.`;

export async function runScenarioStressTest(
  candidate: Candidate,
  scenarios: ScenarioConfig[]
): Promise<ScenarioAssessment> {
  const scenarioDescriptions = scenarios
    .map((s) => `- ID: ${s.id} | Name: ${s.name} (weight: ${s.weight}/100): ${s.description}`)
    .join('\n');

  const userPrompt = `Forecast how this candidate would perform under each scenario.

Candidate ID: ${candidate.id}

Candidate Profile:
${formatCandidateContext(candidate)}

Scenarios to evaluate:
${scenarioDescriptions}

Provide a detailed forecast for each scenario.`;

  const response = await callAgent(SYSTEM_PROMPT, userPrompt, 'ScenarioAgent');

  const fallbackForecasts: ScenarioForecast[] = scenarios.map((s) => ({
    scenarioId: s.id,
    scenarioName: s.name,
    performanceScore: 50,
    confidence: 0.3,
    narrative: 'Insufficient data to forecast performance in this scenario.',
    keyStrengths: ['Unable to assess'],
    keyRisks: ['Insufficient data'],
  }));

  const fallback: ScenarioAssessment = {
    candidateId: candidate.id,
    forecasts: fallbackForecasts,
    overallResilience: 50,
  };

  const parsed = parseAgentResponse(response, fallback);
  return { ...parsed, candidateId: candidate.id };
}
