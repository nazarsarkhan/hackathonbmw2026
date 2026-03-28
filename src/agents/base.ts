import type { Candidate } from '../types';

export function parseAgentResponse<T>(response: string, fallback: T): T {
  try {
    return JSON.parse(response) as T;
  } catch (error) {
    console.error('[parseAgentResponse] Failed to parse JSON:', error);
    return fallback;
  }
}

export function formatCandidateContext(candidate: Candidate): string {
  return [
    `Name: ${candidate.name}`,
    `Current Title: ${candidate.currentTitle}`,
    `Current Company: ${candidate.currentCompany}`,
    `Years of Experience: ${candidate.yearsExperience}`,
    `Education: ${candidate.education}`,
    `Skills: ${candidate.skills.join(', ')}`,
    `Leadership Indicators: ${candidate.leadershipIndicators.join(', ')}`,
    `Industry Exposure: ${candidate.industryExposure.join(', ')}`,
    `Achievements: ${candidate.achievements.join('; ')}`,
    `Bio: ${candidate.bio}`,
    `Source: ${candidate.source}`,
  ].join('\n');
}
