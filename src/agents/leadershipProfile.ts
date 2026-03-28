import { callAgent } from '../lib/openai';
import { parseAgentResponse, formatCandidateContext } from './base';
import type { Candidate, LeadershipProfile } from '../types';

const SYSTEM_PROMPT = `You are a leadership psychologist specializing in executive assessment. Analyze this candidate's leadership archetype and style.

The five leadership archetypes are:
1. **Visionary** — Sets bold direction, inspires through a compelling future vision, excels at innovation and transformation.
2. **Operator** — Drives execution and efficiency, builds scalable systems, excels at operational excellence and delivery.
3. **Diplomat** — Builds consensus and relationships, navigates complex stakeholder landscapes, excels at culture and alignment.
4. **Disruptor** — Challenges the status quo, drives radical change, excels at breaking through inertia and reimagining businesses.
5. **Stabilizer** — Brings order and reliability, manages risk, excels at governance, compliance, and steady-state leadership.

You MUST return a JSON object with EXACTLY this structure:
{
  "candidateId": "string — the candidate's ID (provided in the prompt)",
  "primaryArchetype": "string — one of: Visionary, Operator, Diplomat, Disruptor, Stabilizer",
  "secondaryArchetype": "string — one of: Visionary, Operator, Diplomat, Disruptor, Stabilizer (different from primary)",
  "archetypeScores": {
    "Visionary": number — score from 0 to 100,
    "Operator": number — score from 0 to 100,
    "Diplomat": number — score from 0 to 100,
    "Disruptor": number — score from 0 to 100,
    "Stabilizer": number — score from 0 to 100
  },
  "evidence": ["string array — 3-5 specific pieces of evidence from the candidate's profile that support the archetype classification"],
  "leadershipStyle": "string — 2-3 sentence description of this candidate's unique leadership style and approach"
}

Rules:
- primaryArchetype must be the archetype with the highest score.
- secondaryArchetype must be the archetype with the second-highest score.
- Scores should reflect genuine analysis of the candidate's career history, achievements, and leadership indicators.
- Evidence should cite specific items from the candidate's profile.
- Every candidate will have some score in each archetype — nobody is a pure type.
- Always return valid JSON. No markdown, no code fences.`;

export async function runLeadershipProfile(
  candidate: Candidate
): Promise<LeadershipProfile> {
  const userPrompt = `Analyze the leadership archetype of this candidate.

Candidate ID: ${candidate.id}

Candidate Profile:
${formatCandidateContext(candidate)}

Classify them across all five archetypes and provide evidence-based analysis.`;

  const response = await callAgent(SYSTEM_PROMPT, userPrompt, 'LeadershipProfile');

  const fallback: LeadershipProfile = {
    candidateId: candidate.id,
    primaryArchetype: 'Operator',
    secondaryArchetype: 'Stabilizer',
    archetypeScores: {
      Visionary: 40,
      Operator: 50,
      Diplomat: 40,
      Disruptor: 30,
      Stabilizer: 45,
    },
    evidence: ['Insufficient data for detailed archetype analysis.'],
    leadershipStyle: 'Unable to determine leadership style from available information.',
  };

  const parsed = parseAgentResponse(response, fallback);
  return { ...parsed, candidateId: candidate.id };
}
