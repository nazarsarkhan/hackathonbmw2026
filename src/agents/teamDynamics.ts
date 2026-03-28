import { callAgent } from '../lib/openai';
import { parseAgentResponse, formatCandidateContext } from './base';
import type { Candidate, TeamMember, LeadershipProfile, TeamDynamicsResult, LeadershipArchetype } from '../types';

const SYSTEM_PROMPT = `You are a team composition analyst specializing in executive leadership teams. Evaluate how adding a new candidate would impact the existing leadership team's dynamics.

You MUST return a JSON object with EXACTLY this structure:
{
  "candidateId": "string — the candidate's ID (provided in the prompt)",
  "teamFitScore": number — overall team fit score from 0 to 100,
  "complementaryStrengths": ["string array — 3-5 strengths this candidate adds that the current team lacks"],
  "blindSpots": ["string array — 2-4 blind spots that would remain or worsen with this addition"],
  "frictionRisks": ["string array — 2-4 potential interpersonal or style conflicts with existing team members"],
  "synergyOpportunities": ["string array — 2-4 specific ways this candidate could amplify existing team strengths"],
  "archetypeBalance": {
    "Visionary": number — resulting team archetype balance percentage (0-100),
    "Operator": number — resulting team archetype balance percentage (0-100),
    "Diplomat": number — resulting team archetype balance percentage (0-100),
    "Disruptor": number — resulting team archetype balance percentage (0-100),
    "Stabilizer": number — resulting team archetype balance percentage (0-100)
  }
}

Rules:
- Consider archetype diversity — teams benefit from complementary archetypes.
- Identify genuine friction risks based on archetype clashes (e.g., Disruptor + Stabilizer tension).
- Higher teamFitScore when the candidate fills gaps in the current team composition.
- archetypeBalance should represent the projected team distribution including the new candidate.
- Be specific about which team members might experience friction or synergy.
- Always return valid JSON. No markdown, no code fences.`;

export async function runTeamDynamics(
  candidate: Candidate,
  team: TeamMember[],
  leadershipProfile: LeadershipProfile
): Promise<TeamDynamicsResult> {
  const teamDescription = team
    .map(
      (m) =>
        `- ${m.name} (${m.title}): Archetype=${m.archetype}, Strengths=${m.strengths.join(', ')}, Tenure=${m.tenure} years`
    )
    .join('\n');

  const userPrompt = `Evaluate team dynamics impact of adding this candidate.

Candidate ID: ${candidate.id}

Candidate Profile:
${formatCandidateContext(candidate)}

Candidate Leadership Profile:
- Primary Archetype: ${leadershipProfile.primaryArchetype}
- Secondary Archetype: ${leadershipProfile.secondaryArchetype}
- Archetype Scores: ${JSON.stringify(leadershipProfile.archetypeScores)}
- Leadership Style: ${leadershipProfile.leadershipStyle}

Current Team:
${teamDescription || 'No existing team members provided.'}

Analyze how this candidate would affect the team's composition, dynamics, and overall effectiveness.`;

  const response = await callAgent(SYSTEM_PROMPT, userPrompt, 'TeamDynamics');

  const defaultBalance: Record<LeadershipArchetype, number> = {
    Visionary: 20,
    Operator: 20,
    Diplomat: 20,
    Disruptor: 20,
    Stabilizer: 20,
  };

  const fallback: TeamDynamicsResult = {
    candidateId: candidate.id,
    teamFitScore: 50,
    complementaryStrengths: ['Unable to assess — insufficient data'],
    blindSpots: ['Unable to assess — insufficient data'],
    frictionRisks: ['Unable to assess — insufficient data'],
    synergyOpportunities: ['Unable to assess — insufficient data'],
    archetypeBalance: defaultBalance,
  };

  const parsed = parseAgentResponse(response, fallback);
  return { ...parsed, candidateId: candidate.id };
}
