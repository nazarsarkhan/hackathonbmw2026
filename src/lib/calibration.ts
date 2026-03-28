import type { CalibratedScore } from '@/types/precision';
import type { CandidateRanking } from '@/types';

// LLMs have a documented positivity bias: they over-score candidates by ~10-15 points
// on a 0-100 scale. We apply a 3-stage calibration:
// 1. Mean-shift correction (bias correction)
// 2. Variance compression (LLMs cluster scores in 65-85 band)
// 3. Evidence-quality penalty (low-confidence assessments penalised further)

const POSITIVITY_BIAS = 10;
const VARIANCE_FACTOR = 0.85;
const CALIBRATED_CENTER = 52;
const MAX_CONFIDENCE_PENALTY = 8;

export function calibrateScore(rawScore: number, avgConfidence = 0.7): CalibratedScore {
  // Stage 1 – bias correction
  const biasAdj = rawScore - POSITIVITY_BIAS;
  // Stage 2 – variance compression toward realistic centre
  const compressed = CALIBRATED_CENTER + (biasAdj - CALIBRATED_CENTER) * VARIANCE_FACTOR;
  // Stage 3 – confidence penalty
  const confidencePenalty = (1 - avgConfidence) * MAX_CONFIDENCE_PENALTY;
  const calibrated = Math.max(0, Math.min(100, compressed - confidencePenalty));

  return {
    raw: rawScore,
    calibrated: Math.round(calibrated),
    adjustment: Math.round(calibrated - rawScore),
  };
}

export function calibrateRanking(ranking: CandidateRanking): {
  fit: CalibratedScore;
  leadership: CalibratedScore;
  scenario: CalibratedScore;
  teamFit: CalibratedScore;
  overall: CalibratedScore;
} {
  const avgConf =
    ranking.assessment.dimensions.length > 0
      ? ranking.assessment.dimensions.reduce((s, d) => s + (d.confidence ?? 0.7), 0) /
        ranking.assessment.dimensions.length
      : 0.7;

  return {
    fit: calibrateScore(ranking.fitScore, avgConf),
    leadership: calibrateScore(ranking.leadershipScore, avgConf),
    scenario: calibrateScore(ranking.scenarioScore, avgConf),
    teamFit: calibrateScore(ranking.teamFitScore, avgConf),
    overall: calibrateScore(ranking.overallScore, avgConf),
  };
}
