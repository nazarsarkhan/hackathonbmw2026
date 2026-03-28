import { callAgent, callAgentStream } from '../lib/openai';
import { parseAgentResponse } from './base';
import type { CandidateRanking, Role, DecisionBrief } from '../types';

const SYSTEM_PROMPT = `You are a senior executive advisor specializing in C-suite hiring decisions. Synthesize all candidate assessments into an executive decision brief.

You MUST return a JSON object with EXACTLY this structure:
{
  "executiveSummary": "string — 3-5 sentence executive summary of the overall assessment process and key findings",
  "roleContext": "string — 2-3 sentence summary of the role requirements and why this hire matters",
  "candidateComparisons": [
    {
      "candidateId": "string — the candidate's ID",
      "candidateName": "string — the candidate's name",
      "summary": "string — 2-3 sentence overall assessment summary",
      "pros": ["string array — top 3-5 advantages of this candidate"],
      "cons": ["string array — top 3-5 concerns about this candidate"]
    }
  ],
  "riskAnalysis": "string — 3-5 sentence analysis of key risks across all candidates and scenarios",
  "recommendation": "string — 3-5 sentence clear recommendation with rationale, identifying the top candidate and why",
  "shortlist": [
    {
      "candidateId": "string — the candidate's ID",
      "candidateName": "string — the candidate's name",
      "rationale": "string — 1-2 sentence rationale for including this candidate on the shortlist"
    }
  ]
}

Rules:
- candidateComparisons must include ALL candidates, ordered by overall score (highest first).
- shortlist should include the top 2-3 candidates (or fewer if the pool is small).
- Be decisive in the recommendation — avoid hedging.
- Reference specific scores and evidence from the assessments.
- riskAnalysis should consider scenario stress-test results and team dynamics.
- Always return valid JSON. No markdown, no code fences.`;

export async function runDecisionSynthesis(
  rankings: CandidateRanking[],
  role: Role,
  onChunk?: (delta: string, accumulated: string) => void
): Promise<DecisionBrief> {
  const candidateSummaries = rankings
    .map(
      (r) => `
Candidate: ${r.candidateName} (ID: ${r.candidateId})
  Overall Score: ${r.overallScore.toFixed(1)}/100
  Fit Score: ${r.fitScore.toFixed(1)}/100
  Leadership Score: ${r.leadershipScore.toFixed(1)}/100
  Scenario Score: ${r.scenarioScore.toFixed(1)}/100
  Team Fit Score: ${r.teamFitScore.toFixed(1)}/100
  Assessment Strengths: ${r.assessment.strengths.join(', ')}
  Assessment Risks: ${r.assessment.risks.join(', ')}
  Leadership Archetype: ${r.leadershipProfile.primaryArchetype} / ${r.leadershipProfile.secondaryArchetype}
  Leadership Style: ${r.leadershipProfile.leadershipStyle}
  Scenario Resilience: ${r.scenarioAssessment.overallResilience}/100
  Team Complementary Strengths: ${r.teamDynamics.complementaryStrengths.join(', ')}
  Team Friction Risks: ${r.teamDynamics.frictionRisks.join(', ')}`
    )
    .join('\n');

  const userPrompt = `Synthesize these candidate assessments into an executive decision brief.

Role: ${role.title}
Business Unit: ${role.businessUnit}
Strategic Context: ${role.strategicContext}
Current Challenges: ${role.currentChallenges}

Candidate Rankings (sorted by overall score):
${candidateSummaries}

Provide a comprehensive decision brief with a clear recommendation.`;

  const response = onChunk
    ? await callAgentStream(SYSTEM_PROMPT, userPrompt, 'DecisionSynthesis', onChunk)
    : await callAgent(SYSTEM_PROMPT, userPrompt, 'DecisionSynthesis');

  const fallback: DecisionBrief = {
    executiveSummary: 'Unable to generate executive summary — assessment data may be incomplete.',
    roleContext: `Assessment for ${role.title} in ${role.businessUnit}.`,
    candidateComparisons: rankings.map((r) => ({
      candidateId: r.candidateId,
      candidateName: r.candidateName,
      summary: `${r.candidateName} scored ${r.overallScore.toFixed(1)}/100 overall.`,
      pros: r.assessment.strengths,
      cons: r.assessment.risks,
    })),
    riskAnalysis: 'Unable to generate detailed risk analysis.',
    recommendation: rankings.length > 0
      ? `Based on overall scores, ${rankings[0].candidateName} is the recommended candidate.`
      : 'No candidates available for recommendation.',
    shortlist: rankings.slice(0, 3).map((r) => ({
      candidateId: r.candidateId,
      candidateName: r.candidateName,
      rationale: `Scored ${r.overallScore.toFixed(1)}/100 overall.`,
    })),
  };

  return parseAgentResponse(response, fallback);
}
