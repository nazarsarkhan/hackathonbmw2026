import { callAgent } from '../lib/openai';
import { parseAgentResponse } from './base';
import type { Candidate } from '../types';

const SYSTEM_PROMPT = `You are a talent intelligence agent specializing in parsing raw candidate information into structured data.

Your task: Extract structured candidate information from raw text and return it as JSON.

You MUST return a JSON object with EXACTLY this structure:
{
  "name": "string — full name of the candidate",
  "currentTitle": "string — current or most recent job title",
  "currentCompany": "string — current or most recent company",
  "yearsExperience": number — estimated total years of professional experience,
  "education": "string — highest degree and institution, e.g. 'MBA, Harvard Business School'",
  "skills": ["string array — key professional skills, 5-10 items"],
  "leadershipIndicators": ["string array — evidence of leadership such as 'Led 500-person division', 'Board member', etc."],
  "industryExposure": ["string array — industries the candidate has worked in"],
  "achievements": ["string array — notable accomplishments, awards, results"],
  "bio": "string — 2-3 sentence professional summary"
}

Rules:
- If information is missing or unclear, make reasonable inferences but do NOT fabricate specifics.
- For missing numeric values, estimate conservatively.
- For missing arrays, return at least one entry based on available context, or an empty array if truly nothing is available.
- Always return valid JSON. No markdown, no code fences.`;

export async function runProfileIngestion(
  rawText: string,
  source: Candidate['source']
): Promise<Candidate> {
  const userPrompt = `Parse the following raw candidate information into structured JSON:\n\n${rawText}`;

  const response = await callAgent(SYSTEM_PROMPT, userPrompt, 'ProfileIngestion');

  const fallback: Omit<Candidate, 'id' | 'source'> = {
    name: 'Unknown Candidate',
    currentTitle: 'Unknown',
    currentCompany: 'Unknown',
    yearsExperience: 0,
    education: 'Unknown',
    skills: [],
    leadershipIndicators: [],
    industryExposure: [],
    achievements: [],
    bio: rawText.slice(0, 200),
  };

  const parsed = parseAgentResponse(response, fallback);

  return {
    id: crypto.randomUUID(),
    source,
    name: parsed.name ?? fallback.name,
    currentTitle: parsed.currentTitle ?? fallback.currentTitle,
    currentCompany: parsed.currentCompany ?? fallback.currentCompany,
    yearsExperience: parsed.yearsExperience ?? fallback.yearsExperience,
    education: parsed.education ?? fallback.education,
    skills: parsed.skills ?? fallback.skills,
    leadershipIndicators: parsed.leadershipIndicators ?? fallback.leadershipIndicators,
    industryExposure: parsed.industryExposure ?? fallback.industryExposure,
    achievements: parsed.achievements ?? fallback.achievements,
    bio: parsed.bio ?? fallback.bio,
  };
}
