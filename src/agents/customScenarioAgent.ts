import { callAgent } from '@/lib/openai';
import type { CandidateRanking, CustomScenarioResult } from '@/types';

const SYSTEM_PROMPT = `You are a strategic scenario planner for BMW Group. Given a new hypothetical scenario and candidate profiles with their existing assessments, predict how each candidate would perform in this scenario. Be specific to their actual backgrounds and existing scores.

Return valid JSON matching this exact structure:
{
  "scenarioName": "string",
  "scenarioSummary": "string — 1 sentence",
  "results": [
    {
      "candidateId": "string",
      "candidateName": "string",
      "performanceScore": 75,
      "narrative": "string — 2-3 sentences specific to this candidate",
      "keyStrengths": ["string"],
      "keyRisks": ["string"]
    }
  ]
}`;

function buildPrompt(scenarioDescription: string, rankings: CandidateRanking[]): string {
  const candidateSummaries = rankings
    .map((r) => {
      const archetype = r.leadershipProfile?.primaryArchetype ?? 'Unknown';
      const strengths = r.assessment?.strengths?.slice(0, 3).join(', ') ?? 'N/A';
      const risks = r.assessment?.risks?.slice(0, 2).join(', ') ?? 'N/A';
      return `- ${r.candidateName} (ID: ${r.candidateId})
    Archetype: ${archetype} | Fit: ${Math.round(r.fitScore)} | Leadership: ${Math.round(r.leadershipScore)} | Scenario resilience: ${Math.round(r.scenarioScore)} | Team fit: ${Math.round(r.teamFitScore)}
    Strengths: ${strengths}
    Risks: ${risks}`;
    })
    .join('\n\n');

  return `NEW SCENARIO TO EVALUATE:
"${scenarioDescription}"

CANDIDATES TO ASSESS (use their existing profiles as context):
${candidateSummaries}

Score each candidate 0-100 for this specific scenario. Be specific about why each candidate would succeed or struggle given their backgrounds.`;
}

export async function runCustomScenario(
  scenarioDescription: string,
  rankings: CandidateRanking[]
): Promise<CustomScenarioResult> {
  const userPrompt = buildPrompt(scenarioDescription, rankings);
  const raw = await callAgent(SYSTEM_PROMPT, userPrompt, 'CustomScenarioAgent', 0.7);

  try {
    const parsed = JSON.parse(raw) as CustomScenarioResult;
    return {
      scenarioName: parsed.scenarioName ?? 'Custom Scenario',
      scenarioSummary: parsed.scenarioSummary ?? scenarioDescription,
      results: parsed.results ?? [],
    };
  } catch {
    return {
      scenarioName: 'Custom Scenario',
      scenarioSummary: scenarioDescription,
      results: rankings.map((r) => ({
        candidateId: r.candidateId,
        candidateName: r.candidateName,
        performanceScore: r.scenarioScore,
        narrative: 'Analysis unavailable — using existing scenario score as fallback.',
        keyStrengths: r.assessment?.strengths?.slice(0, 2) ?? [],
        keyRisks: r.assessment?.risks?.slice(0, 2) ?? [],
      })),
    };
  }
}
