import { callAgent } from '../lib/openai';
import { parseAgentResponse } from './base';
import type { CandidateRanking, Role, ScenarioConfig, InterviewQuestion } from '../types';

const SYSTEM_PROMPT = `You are a senior talent acquisition partner at BMW Group specializing in C-suite hiring.
Generate a targeted interview pack for a specific executive candidate based on their AI-assessed profile.

Focus questions on:
1. Gaps identified in their scores (low-scoring dimensions = most important to probe)
2. BMW's specific business scenarios (EV, supply chain, APAC, regulatory)
3. Team dynamics fit and leadership style alignment
4. High-impact behavioral evidence gathering

You MUST return a JSON object with EXACTLY this structure:
{
  "questions": [
    {
      "type": "behavioral" | "technical" | "scenario" | "team-fit",
      "question": "string — the interview question",
      "rationale": "string — why this question is important for THIS candidate",
      "followUp": "string — optional follow-up probe"
    }
  ]
}

Generate exactly 7 questions: 2 behavioral, 2 scenario, 1 technical, 1 team-fit, 1 on their biggest risk area.
Make questions specific to this candidate's profile — not generic.
Always return valid JSON. No markdown, no code fences.`;

export async function generateInterviewQuestions(
  ranking: CandidateRanking,
  role: Role,
  scenarios: ScenarioConfig[]
): Promise<InterviewQuestion[]> {
  const topScenarios = [...scenarios]
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 2)
    .map((s) => s.name)
    .join(', ');

  const lowestDimension = [
    { name: 'Role Fit', score: ranking.fitScore },
    { name: 'Leadership', score: ranking.leadershipScore },
    { name: 'Scenario Resilience', score: ranking.scenarioScore },
    { name: 'Team Fit', score: ranking.teamFitScore },
  ].sort((a, b) => a.score - b.score)[0];

  const userPrompt = `Generate an interview pack for this candidate.

ROLE: ${role.title} — ${role.businessUnit}
Strategic Context: ${role.strategicContext}

CANDIDATE: ${ranking.candidateName}
  Leadership Archetype: ${ranking.leadershipProfile.primaryArchetype} / ${ranking.leadershipProfile.secondaryArchetype}
  Leadership Style: ${ranking.leadershipProfile.leadershipStyle}

SCORES (0-100):
  Role Fit: ${Math.round(ranking.fitScore)} — ${ranking.fitScore < 60 ? '⚠ BELOW TARGET' : 'OK'}
  Leadership: ${Math.round(ranking.leadershipScore)} — ${ranking.leadershipScore < 60 ? '⚠ BELOW TARGET' : 'OK'}
  Scenario Resilience: ${Math.round(ranking.scenarioScore)} — ${ranking.scenarioScore < 60 ? '⚠ BELOW TARGET' : 'OK'}
  Team Fit: ${Math.round(ranking.teamFitScore)} — ${ranking.teamFitScore < 60 ? '⚠ BELOW TARGET' : 'OK'}

KEY GAPS (probe hard on these):
  Lowest dimension: ${lowestDimension.name} (${Math.round(lowestDimension.score)}/100)
  Assessment risks: ${ranking.assessment.risks.join(', ')}
  Team friction risks: ${ranking.teamDynamics.frictionRisks.join(', ') || 'None identified'}

HIGH-PRIORITY BMW SCENARIOS: ${topScenarios}

Generate 7 highly specific interview questions targeting this candidate's exact profile and gaps.`;

  const response = await callAgent(SYSTEM_PROMPT, userPrompt, 'InterviewAgent');

  const fallback: { questions: InterviewQuestion[] } = {
    questions: [
      {
        type: 'behavioral',
        question: `Tell me about a time you led a major transformation in a complex organization. What was your approach and what was the outcome?`,
        rationale: 'Probes leadership under pressure, relevant to BMW transformation agenda.',
        followUp: 'What would you do differently today?',
      },
      {
        type: 'scenario',
        question: `BMW is facing a $2B EV battery supply disruption affecting 6 production lines. Walk me through your first 30 days of response.`,
        rationale: 'Tests crisis leadership and operational decision-making under uncertainty.',
      },
      {
        type: 'team-fit',
        question: `Describe a situation where your leadership style clashed with a peer. How did you resolve it?`,
        rationale: 'Assesses self-awareness and team integration capability.',
      },
    ],
  };

  const parsed = parseAgentResponse<{ questions: InterviewQuestion[] }>(response, fallback);
  return parsed.questions ?? fallback.questions;
}
