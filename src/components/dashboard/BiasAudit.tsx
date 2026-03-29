import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { ShieldCheck, AlertTriangle, Info } from 'lucide-react';
import type { CandidateRanking } from '@/types';
import type { PrecisionMetrics } from '@/types/precision';

interface BiasAuditProps {
  rankings: CandidateRanking[];
  precisionMap: Record<string, PrecisionMetrics>;
}

type BiasRisk = 'Low' | 'Medium' | 'High';

interface BiasFlag {
  title: string;
  detail: string;
  severity: 'info' | 'warn' | 'critical';
}

function stdDev(values: number[]): number {
  if (values.length < 2) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}

function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function computeBiasAudit(rankings: CandidateRanking[], precisionMap: Record<string, PrecisionMetrics>) {
  const flags: BiasFlag[] = [];

  if (rankings.length < 2) {
    return { risk: 'Low' as BiasRisk, flags: [], spread: 0, lowestComposite: 0, highestComposite: 0 };
  }

  const composites = rankings.map((r) => r.overallScore);
  const spread = Math.round(Math.max(...composites) - Math.min(...composites));
  const highest = Math.max(...composites);
  const lowest = Math.min(...composites);

  // 1. Score spread check — very small spread suggests compressed scoring
  if (spread < 10) {
    flags.push({
      title: 'Compressed Score Range',
      detail: `All composite scores fall within ${spread} pts. This may indicate LLM score inflation or insufficient differentiation.`,
      severity: 'warn',
    });
  }

  // 2. Uniform dimension check — stdDev < 5 for a dimension across all candidates
  const dimChecks = [
    { label: 'Fit',        values: rankings.map((r) => r.fitScore) },
    { label: 'Leadership', values: rankings.map((r) => r.leadershipScore) },
    { label: 'Scenario',   values: rankings.map((r) => r.scenarioScore) },
    { label: 'Team Fit',   values: rankings.map((r) => r.teamFitScore) },
  ];
  dimChecks.forEach(({ label, values }) => {
    const sd = stdDev(values);
    if (sd < 5) {
      flags.push({
        title: `Uniform Scores: ${label}`,
        detail: `All candidates score within ~5 pts on ${label} (stdDev: ${sd.toFixed(1)}). Possible anchoring bias.`,
        severity: 'warn',
      });
    }
  });

  // 3. Data completeness correlation
  const completenessScores = rankings
    .filter((r) => precisionMap[r.candidateId]?.dataCompleteness?.score !== undefined)
    .map((r) => ({
      completeness: precisionMap[r.candidateId].dataCompleteness.score,
      overall: r.overallScore,
    }));

  if (completenessScores.length >= 3) {
    // Simple correlation: rank correlation
    const sortedByCompleteness = [...completenessScores].sort((a, b) => b.completeness - a.completeness);
    const sortedByScore = [...completenessScores].sort((a, b) => b.overall - a.overall);
    // Check if rankings are identical (positive correlation)
    let rankMatches = 0;
    sortedByCompleteness.forEach((item, i) => {
      const scoreRank = sortedByScore.findIndex((x) => x.completeness === item.completeness);
      if (Math.abs(i - scoreRank) <= 1) rankMatches++;
    });
    const correlation = rankMatches / completenessScores.length;
    if (correlation >= 0.8) {
      flags.push({
        title: 'Profile Completeness Correlation',
        detail: `Candidates with more complete profiles tend to score higher (${Math.round(correlation * 100)}% rank alignment). Results may be biased toward well-documented candidates.`,
        severity: 'warn',
      });
    }
  }

  // 4. Check if #1 candidate dominates all dimensions (overconfidence)
  const sorted = [...rankings].sort((a, b) => b.overallScore - a.overallScore);
  if (sorted.length >= 2) {
    const leader = sorted[0];
    const dominatesAll =
      leader.fitScore > sorted[1].fitScore &&
      leader.leadershipScore > sorted[1].leadershipScore &&
      leader.scenarioScore > sorted[1].scenarioScore &&
      leader.teamFitScore > sorted[1].teamFitScore;
    if (!dominatesAll) {
      flags.push({
        title: 'Ranking Nuance Present',
        detail: `${leader.candidateName} does not dominate all dimensions — the ranking is contextual and scenario-weight sensitive.`,
        severity: 'info',
      });
    }
  }

  // Overall risk
  const criticals = flags.filter((f) => f.severity === 'critical').length;
  const warns = flags.filter((f) => f.severity === 'warn').length;
  const risk: BiasRisk = criticals > 0 ? 'High' : warns >= 2 ? 'Medium' : warns === 1 ? 'Medium' : 'Low';

  // Dimension averages
  const dimAverages = dimChecks.map(({ label, values }) => ({
    label,
    avg: Math.round(mean(values)),
    sd: parseFloat(stdDev(values).toFixed(1)),
  }));

  return { risk, flags, spread, lowestComposite: Math.round(lowest), highestComposite: Math.round(highest), dimAverages };
}

export function BiasAudit({ rankings, precisionMap }: BiasAuditProps) {
  const audit = useMemo(
    () => computeBiasAudit(rankings, precisionMap),
    [rankings, precisionMap]
  );

  const riskColor = {
    Low:    { badge: 'bg-green-500/10 text-green-400 border-green-500/30', icon: 'text-green-400' },
    Medium: { badge: 'bg-amber-500/10 text-amber-400 border-amber-500/30', icon: 'text-amber-400' },
    High:   { badge: 'bg-red-500/10 text-red-400 border-red-500/30',       icon: 'text-red-400' },
  }[audit.risk];

  const severityIcon = (s: BiasFlag['severity']) => {
    if (s === 'critical') return <AlertTriangle className="size-3.5 text-red-400 shrink-0 mt-0.5" />;
    if (s === 'warn')     return <AlertTriangle className="size-3.5 text-amber-400 shrink-0 mt-0.5" />;
    return <Info className="size-3.5 text-blue-400 shrink-0 mt-0.5" />;
  };

  return (
    <div className="bg-card border border-border rounded-xl p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <ShieldCheck className={cn('size-4 shrink-0', riskColor.icon)} />
          <div>
            <h4 className="text-sm font-semibold text-foreground">Bias Audit</h4>
            <p className="text-xs text-muted-foreground">Statistical analysis of potential scoring biases — no AI needed</p>
          </div>
        </div>
        <span className={cn('text-xs font-semibold px-2.5 py-1 rounded-full border', riskColor.badge)}>
          Bias Risk: {audit.risk}
        </span>
      </div>

      {/* Key stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-background border border-border rounded-lg p-3 text-center">
          <div className="text-lg font-bold tabular-nums text-foreground">{audit.spread}</div>
          <div className="text-[0.65rem] text-muted-foreground mt-0.5">Score Spread (pts)</div>
        </div>
        <div className="bg-background border border-border rounded-lg p-3 text-center">
          <div className="text-lg font-bold tabular-nums text-green-400">{audit.highestComposite}</div>
          <div className="text-[0.65rem] text-muted-foreground mt-0.5">Highest Composite</div>
        </div>
        <div className="bg-background border border-border rounded-lg p-3 text-center">
          <div className="text-lg font-bold tabular-nums text-red-400">{audit.lowestComposite}</div>
          <div className="text-[0.65rem] text-muted-foreground mt-0.5">Lowest Composite</div>
        </div>
        <div className="bg-background border border-border rounded-lg p-3 text-center">
          <div className="text-lg font-bold tabular-nums text-foreground">{rankings.length}</div>
          <div className="text-[0.65rem] text-muted-foreground mt-0.5">Candidates</div>
        </div>
      </div>

      {/* Dimension variance table */}
      {audit.dimAverages && (
        <div className="space-y-1.5">
          <h5 className="text-xs font-medium text-muted-foreground">Dimension Averages &amp; Variance</h5>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {audit.dimAverages.map((d) => (
              <div key={d.label} className="bg-background border border-border rounded-md p-2 text-center">
                <div className="text-xs font-semibold text-foreground tabular-nums">{d.avg}</div>
                <div className="text-[0.6rem] text-muted-foreground">{d.label}</div>
                <div className={cn(
                  'text-[0.55rem] font-medium mt-0.5',
                  d.sd < 5 ? 'text-amber-400' : 'text-muted-foreground/60'
                )}>
                  ±{d.sd} stddev
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Flags */}
      {audit.flags.length === 0 ? (
        <div className="flex items-center gap-2 text-xs text-green-400 bg-green-500/5 border border-green-500/20 rounded-lg p-3">
          <ShieldCheck className="size-4 shrink-0" />
          No statistically significant bias pattern detected. Results appear well-differentiated.
        </div>
      ) : (
        <div className="space-y-2">
          {audit.flags.map((f, i) => (
            <div
              key={i}
              className={cn(
                'flex items-start gap-2 text-xs p-3 rounded-lg border',
                f.severity === 'critical' ? 'bg-red-500/5 border-red-500/20' :
                f.severity === 'warn'     ? 'bg-amber-500/5 border-amber-500/20' :
                                            'bg-blue-500/5 border-blue-500/20'
              )}
            >
              {severityIcon(f.severity)}
              <div className="space-y-0.5">
                <div className={cn(
                  'font-medium',
                  f.severity === 'critical' ? 'text-red-400' :
                  f.severity === 'warn'     ? 'text-amber-400' :
                                              'text-blue-400'
                )}>{f.title}</div>
                <div className="text-muted-foreground leading-snug">{f.detail}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
