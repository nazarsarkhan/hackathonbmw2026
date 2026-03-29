import { callAgentStream } from '@/lib/openai';
import type { CandidateRanking, Role } from '@/types';

const SYSTEM_PROMPT = `You are an expert executive hiring advisor for BMW Group.
You have access to complete candidate assessment data provided by the user.
Answer questions about candidates concisely and professionally.
Always reference specific scores and data points when making comparisons.
Keep answers focused and under 200 words unless the question requires depth.
Format lists with bullet points. Do not invent data not in the context.
Respond as JSON: { "answer": "your response here" }`;

function buildCandidateContext(rankings: CandidateRanking[], role: Role | null): string {
  const sorted = [...rankings].sort((a, b) => b.overallScore - a.overallScore);
  const roleInfo = role ? `Role: ${role.title} at ${role.businessUnit}.\n` : '';

  const candidateSummaries = sorted
    .map((r, i) => {
      const archetype = r.leadershipProfile?.primaryArchetype ?? 'Unknown';
      const strengths = r.assessment?.strengths?.slice(0, 2).join(', ') ?? 'N/A';
      const risks = r.assessment?.risks?.slice(0, 2).join(', ') ?? 'N/A';
      const resilience = r.scenarioAssessment?.overallResilience;
      return `
#${i + 1} ${r.candidateName} (Overall: ${Math.round(r.overallScore)}/100)
  Archetype: ${archetype} | Fit: ${Math.round(r.fitScore)} | Leadership: ${Math.round(r.leadershipScore)} | Scenario: ${Math.round(r.scenarioScore)} | Team Fit: ${Math.round(r.teamFitScore)}
  Resilience: ${resilience !== undefined ? Math.round(resilience) : 'N/A'}
  Top Strengths: ${strengths}
  Key Risks: ${risks}`.trim();
    })
    .join('\n\n');

  return `${roleInfo}CANDIDATE RANKINGS:\n\n${candidateSummaries}`;
}

export async function askChatAgent(
  question: string,
  rankings: CandidateRanking[],
  role: Role | null,
  onChunk: (delta: string, accumulated: string) => void
): Promise<string> {
  const context = buildCandidateContext(rankings, role);
  const userPrompt = `Context:\n${context}\n\nQuestion: ${question}`;

  const raw = await callAgentStream(SYSTEM_PROMPT, userPrompt, 'ChatAgent', onChunk);

  try {
    const parsed = JSON.parse(raw);
    return parsed.answer ?? raw;
  } catch {
    return raw;
  }
}
