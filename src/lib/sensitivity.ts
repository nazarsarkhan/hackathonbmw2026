import type { CandidateRanking } from '@/types';
import type { SensitivityScenario } from '@/types/precision';

const WEIGHT_SCENARIOS: Omit<SensitivityScenario, 'rankings'>[] = [
  { label: 'Current (30/20/30/20)',       weights: { fit: 30, leadership: 20, scenario: 30, teamFit: 20 } },
  { label: 'Equal (25/25/25/25)',         weights: { fit: 25, leadership: 25, scenario: 25, teamFit: 25 } },
  { label: 'Fit-heavy (50/15/25/10)',     weights: { fit: 50, leadership: 15, scenario: 25, teamFit: 10 } },
  { label: 'Leader-heavy (15/50/20/15)',  weights: { fit: 15, leadership: 50, scenario: 20, teamFit: 15 } },
  { label: 'Scenario-heavy (20/15/50/15)', weights: { fit: 20, leadership: 15, scenario: 50, teamFit: 15 } },
  { label: 'Team-heavy (20/15/20/45)',    weights: { fit: 20, leadership: 15, scenario: 20, teamFit: 45 } },
];

function computeScore(
  r: CandidateRanking,
  w: { fit: number; leadership: number; scenario: number; teamFit: number }
): number {
  const total = w.fit + w.leadership + w.scenario + w.teamFit || 100;
  return (
    r.fitScore        * (w.fit        / total) +
    r.leadershipScore * (w.leadership / total) +
    r.scenarioScore   * (w.scenario   / total) +
    r.teamFitScore    * (w.teamFit    / total)
  );
}

export function computeSensitivityMatrix(rankings: CandidateRanking[]): SensitivityScenario[] {
  return WEIGHT_SCENARIOS.map((scenario) => {
    const scored = rankings
      .map((r) => ({ candidateId: r.candidateId, candidateName: r.candidateName, score: computeScore(r, scenario.weights) }))
      .sort((a, b) => b.score - a.score)
      .map((r, i) => ({ ...r, rank: i + 1, score: parseFloat(r.score.toFixed(1)) }));
    return { ...scenario, rankings: scored };
  });
}

export function getRankVolatility(
  candidateId: string,
  matrix: SensitivityScenario[]
): { min: number; max: number; isStable: boolean } {
  const ranks = matrix.map((s) => s.rankings.find((r) => r.candidateId === candidateId)?.rank ?? 99);
  const min = Math.min(...ranks);
  const max = Math.max(...ranks);
  return { min, max, isStable: max - min <= 1 };
}
