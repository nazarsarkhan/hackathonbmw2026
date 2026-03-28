import type { CandidateRanking, ScenarioConfig } from '@/types';

function escapeCsv(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportRankingsCSV(rankings: CandidateRanking[], scenarios: ScenarioConfig[]): void {
  const sorted = [...rankings].sort((a, b) => b.overallScore - a.overallScore);

  const scenarioHeaders = scenarios.map((s) => s.name);

  const headers = [
    'Rank',
    'Candidate',
    'Overall Score',
    'Fit Score',
    'Leadership Score',
    'Scenario Score',
    'Team Fit Score',
    'Archetype',
    'Secondary Archetype',
    'Source',
    'Strengths',
    'Risks',
    ...scenarioHeaders.map((n) => `Scenario: ${n}`),
  ];

  const rows = sorted.map((r, i) => {
    const scenarioCols = scenarios.map((s) => {
      const forecast = r.scenarioAssessment.forecasts.find((f) => f.scenarioId === s.id);
      return forecast ? Math.round(forecast.performanceScore) : '';
    });

    return [
      i + 1,
      r.candidateName,
      Math.round(r.overallScore),
      Math.round(r.fitScore),
      Math.round(r.leadershipScore),
      Math.round(r.scenarioScore),
      Math.round(r.teamFitScore),
      r.leadershipProfile?.primaryArchetype ?? '',
      r.leadershipProfile?.secondaryArchetype ?? '',
      r.candidateSource ?? 'form',
      r.assessment?.strengths?.join('; ') ?? '',
      r.assessment?.risks?.join('; ') ?? '',
      ...scenarioCols,
    ].map(escapeCsv);
  });

  const csvContent = [headers.map(escapeCsv), ...rows].map((row) => row.join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `bmw-rankings-${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
