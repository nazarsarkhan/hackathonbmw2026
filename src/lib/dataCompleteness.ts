import type { Candidate } from '@/types';
import type { DataCompletenessResult } from '@/types/precision';

export function scoreDataCompleteness(candidate: Candidate): DataCompletenessResult {
  const penalties: string[] = [];
  let score = 0;

  // Bio quality – 25 pts
  const wordCount = candidate.bio.trim().split(/\s+/).filter(Boolean).length;
  if (wordCount >= 100) score += 25;
  else if (wordCount >= 50) score += 15;
  else if (wordCount >= 20) score += 5;
  else penalties.push('Bio too short (<20 words) — assessment confidence will be low');

  // Metric achievements – 30 pts
  const metricAchievements = candidate.achievements.filter((a) => /\d/.test(a));
  if (metricAchievements.length >= 3) score += 30;
  else if (metricAchievements.length >= 2) score += 20;
  else if (metricAchievements.length >= 1) score += 10;
  else penalties.push('No metric achievements (e.g. "$40M P&L", "400 engineers") — scenario scoring will be imprecise');

  // Skills depth – 15 pts
  if (candidate.skills.length >= 6) score += 15;
  else if (candidate.skills.length >= 3) score += 8;
  else penalties.push('Fewer than 3 skills listed');

  // Leadership indicators – 20 pts
  if (candidate.leadershipIndicators.length >= 3) score += 20;
  else if (candidate.leadershipIndicators.length >= 2) score += 12;
  else if (candidate.leadershipIndicators.length >= 1) score += 5;
  else penalties.push('No leadership indicators — archetype scoring will rely on inference');

  // Industry exposure – 10 pts
  if (candidate.industryExposure.length >= 2) score += 10;
  else if (candidate.industryExposure.length >= 1) score += 5;

  return {
    candidateId: candidate.id,
    score: Math.min(100, score),
    hasDetailedBio: wordCount >= 50,
    hasMetricAchievements: metricAchievements.length > 0,
    hasLeadershipIndicators: candidate.leadershipIndicators.length > 0,
    wordCount,
    achievementCount: candidate.achievements.length,
    penaltyNotes: penalties,
  };
}
