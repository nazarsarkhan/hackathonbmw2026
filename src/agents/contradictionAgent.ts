import { callAgent } from '../lib/openai';
import { parseAgentResponse } from './base';
import type { CandidateRanking } from '../types';
import type { ContradictionResult, ContradictionFlag } from '../types/precision';

const SYSTEM_PROMPT = `You are an assessment quality reviewer. Check if a candidate's scores and evidence are internally consistent.

Look for contradictions such as:
- High fit score but risks list mentions lack of required experience
- High leadership score but evidence only shows individual contributor work
- Low scenario resilience despite strong crisis management background
- High team fit despite noted cultural friction risks

You MUST return a JSON object with EXACTLY this structure:
{
  "flags": [
    {
      "dimension": "string — which dimension has the contradiction",
      "issue": "string — clear description of the inconsistency",
      "severity": "critical" | "moderate"
    }
  ],
  "consistencyScore": number — 0 to 100, where 100 = fully consistent assessment
}

Rules:
- Only flag genuine logical contradictions, not normal score variation
- "critical" = score and evidence directly contradict each other
- "moderate" = score seems inconsistent with supporting evidence
- If assessment is consistent, return empty flags array and consistencyScore of 90-100
- Always return valid JSON. No markdown, no code fences.`;

export async function runContradictionCheck(ranking: CandidateRanking): Promise<ContradictionResult> {
  const userPrompt = `Check this candidate assessment for internal contradictions.

Candidate: ${ranking.candidateName}
Overall Fit: ${Math.round(ranking.fitScore)}/100
Leadership Score: ${Math.round(ranking.leadershipScore)}/100
Scenario Score: ${Math.round(ranking.scenarioScore)}/100
Team Fit: ${Math.round(ranking.teamFitScore)}/100
Overall: ${Math.round(ranking.overallScore)}/100

Primary Archetype: ${ranking.leadershipProfile?.primaryArchetype}
Leadership Style: ${ranking.leadershipProfile?.leadershipStyle ?? 'N/A'}

Strengths: ${ranking.assessment?.strengths?.join(', ') ?? 'None listed'}
Risks: ${ranking.assessment?.risks?.join(', ') ?? 'None listed'}

Evidence from dimensions:
${ranking.assessment?.dimensions?.map((d) => `  ${d.dimension} (${Math.round(d.score)}, conf ${d.confidence?.toFixed(2) ?? '?'}): ${d.evidence}`).join('\n') ?? 'No dimension evidence available'}

Team Friction Risks: ${ranking.teamDynamics?.frictionRisks?.join(', ') ?? 'None'}
Scenario Resilience: ${Math.round(ranking.scenarioAssessment?.overallResilience ?? 0)}/100

Identify any contradictions between these scores and their supporting evidence.`;

  const response = await callAgent(SYSTEM_PROMPT, userPrompt, 'ContradictionAgent');

  const fallback: { flags: ContradictionFlag[]; consistencyScore: number } = {
    flags: [],
    consistencyScore: 80,
  };

  const parsed = parseAgentResponse<{ flags: ContradictionFlag[]; consistencyScore: number }>(
    response,
    fallback
  );

  return {
    candidateId: ranking.candidateId,
    flags: parsed.flags ?? [],
    consistencyScore: parsed.consistencyScore ?? 80,
    hasIssues: (parsed.flags ?? []).length > 0,
  };
}
