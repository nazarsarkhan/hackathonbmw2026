import type { LeadershipArchetype } from './index';

export interface ExtractedFact {
  fact: string;
  source: 'bio' | 'achievements' | 'skills' | 'title' | 'other';
  hasMetric: boolean; // contains numbers/percentages/dollar amounts
  isVerifiable: boolean; // can be cross-referenced
}

export interface FactExtractionResult {
  candidateId: string;
  facts: ExtractedFact[];
  verifiableCount: number;
  unverifiableCount: number;
  metricCount: number;
}

export interface ContradictionFlag {
  dimension: string;
  issue: string;
  severity: 'critical' | 'moderate';
}

export interface ContradictionResult {
  candidateId: string;
  flags: ContradictionFlag[];
  consistencyScore: number; // 0-100, higher = more consistent
  hasIssues: boolean;
}

export interface DataCompletenessResult {
  candidateId: string;
  score: number; // 0-100
  hasDetailedBio: boolean;
  hasMetricAchievements: boolean;
  hasLeadershipIndicators: boolean;
  wordCount: number;
  achievementCount: number;
  penaltyNotes: string[];
}

export interface CalibratedScore {
  raw: number;
  calibrated: number;
  adjustment: number; // negative = LLM over-rated
}

export interface AssessmentVariance {
  mean: number;
  stdDev: number;
  min: number;
  max: number;
  reliability: 'high' | 'medium' | 'low'; // stdDev <5=high, <12=medium, >=12=low
}

export interface PrecisionMetrics {
  dataCompleteness: DataCompletenessResult;
  factExtraction?: FactExtractionResult;
  contradictions?: ContradictionResult;
  calibration: {
    fit: CalibratedScore;
    leadership: CalibratedScore;
    scenario: CalibratedScore;
    teamFit: CalibratedScore;
    overall: CalibratedScore;
  };
  assessmentVariance?: AssessmentVariance;
}

export interface SensitivityScenario {
  label: string;
  weights: { fit: number; leadership: number; scenario: number; teamFit: number };
  rankings: { candidateId: string; candidateName: string; rank: number; score: number }[];
}

export interface BenchmarkProfile {
  roleTitle: string;
  idealScores: { fit: number; leadership: number; scenario: number; teamFit: number };
  idealArchetype: LeadershipArchetype;
  mustHaveTraits: string[];
  gapThresholds: { fit: number; leadership: number; scenario: number; teamFit: number };
}
