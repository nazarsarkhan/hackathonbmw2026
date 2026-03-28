import { callAgent } from '../lib/openai';
import { parseAgentResponse, formatCandidateContext } from './base';
import type { Candidate } from '../types';
import type { FactExtractionResult, ExtractedFact } from '../types/precision';

const SYSTEM_PROMPT = `You are a data quality analyst. Extract verifiable factual claims from a candidate's profile.

A verifiable fact is something that could in principle be checked against a reference (LinkedIn, company records, published data).
A metric fact contains numbers, percentages, dollar amounts, headcount, or time periods.

You MUST return a JSON object with EXACTLY this structure:
{
  "facts": [
    {
      "fact": "string — the specific factual claim",
      "source": "bio" | "achievements" | "skills" | "title" | "other",
      "hasMetric": boolean — true if fact contains numbers/metrics,
      "isVerifiable": boolean — true if this claim could be externally verified
    }
  ]
}

Rules:
- Only extract facts explicitly stated in the profile — do NOT infer or assume
- Generic claims like "strong leader" are NOT facts — skip them
- Good fact example: "Led a team of 200 engineers at BMW supplier for 5 years"
- Bad fact example: "Has strong leadership presence"
- Extract up to 10 facts
- Always return valid JSON. No markdown, no code fences.`;

export async function runFactExtraction(candidate: Candidate): Promise<FactExtractionResult> {
  const userPrompt = `Extract verifiable facts from this candidate profile.

Candidate ID: ${candidate.id}

${formatCandidateContext(candidate)}`;

  const response = await callAgent(SYSTEM_PROMPT, userPrompt, 'FactExtraction');

  const fallback: { facts: ExtractedFact[] } = { facts: [] };
  const parsed = parseAgentResponse<{ facts: ExtractedFact[] }>(response, fallback);
  const facts = parsed.facts ?? [];

  return {
    candidateId: candidate.id,
    facts,
    verifiableCount: facts.filter((f) => f.isVerifiable).length,
    unverifiableCount: facts.filter((f) => !f.isVerifiable).length,
    metricCount: facts.filter((f) => f.hasMetric).length,
  };
}
