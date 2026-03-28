import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { SensitivityMatrix } from './SensitivityMatrix';
import { computeSensitivityMatrix } from '@/lib/sensitivity';
import type { CandidateRanking } from '@/types';
import type { BenchmarkProfile, PrecisionMetrics } from '@/types/precision';
import { ShieldCheck, AlertTriangle, TrendingDown, Database, Activity, Target } from 'lucide-react';

interface PrecisionDashboardProps {
  rankings: CandidateRanking[];
  precisionMap: Record<string, PrecisionMetrics>;
  benchmark: BenchmarkProfile | null;
}

function ReliabilityBadge({ reliability }: { reliability: 'high' | 'medium' | 'low' }) {
  return (
    <span className={cn(
      'text-[0.6rem] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider',
      reliability === 'high'   && 'bg-green-500/10 text-green-400',
      reliability === 'medium' && 'bg-amber-500/10 text-amber-400',
      reliability === 'low'    && 'bg-red-500/10 text-red-400',
    )}>
      {reliability} reliability
    </span>
  );
}

function DataBar({ score, label }: { score: number; label: string }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className={cn(
          'font-semibold',
          score >= 70 ? 'text-green-400' : score >= 45 ? 'text-amber-400' : 'text-red-400'
        )}>{score}/100</span>
      </div>
      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all', score >= 70 ? 'bg-green-500' : score >= 45 ? 'bg-amber-500' : 'bg-red-500')}
          style={{ width: `${score}%` }}
        />
      </div>
    </div>
  );
}

export function PrecisionDashboard({ rankings, precisionMap, benchmark }: PrecisionDashboardProps) {
  const matrix = useMemo(() => computeSensitivityMatrix(rankings), [rankings]);
  const sorted = useMemo(() => [...rankings].sort((a, b) => b.overallScore - a.overallScore), [rankings]);

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="flex items-start gap-3">
        <ShieldCheck className="size-5 text-primary mt-0.5 shrink-0" />
        <div>
          <h3 className="text-base font-semibold text-foreground">Assessment Precision Analysis</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Data quality, calibration, contradiction detection, and ranking stability — no additional AI needed for this view.
          </p>
        </div>
      </div>

      {/* Per-candidate precision cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sorted.map((r, rank) => {
          const pm = precisionMap[r.candidateId];
          if (!pm) return null;
          const cal = pm.calibration;

          return (
            <div key={r.candidateId} className="bg-card border border-border rounded-xl p-5 space-y-4">
              {/* Card header */}
              <div className="flex items-center gap-3">
                <span className={cn(
                  'flex items-center justify-center size-7 rounded-full text-xs font-bold shrink-0',
                  rank === 0 ? 'bg-amber-500/15 text-amber-400' : 'bg-muted text-muted-foreground'
                )}>#{rank + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{r.candidateName}</p>
                  {pm.assessmentVariance && (
                    <div className="flex items-center gap-2 mt-0.5">
                      <ReliabilityBadge reliability={pm.assessmentVariance.reliability} />
                      <span className="text-[0.6rem] text-muted-foreground">
                        +/-{pm.assessmentVariance.stdDev} pts variance
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Data completeness */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Database className="size-3.5 text-muted-foreground" />
                  <span className="text-xs font-medium text-muted-foreground">Data Completeness</span>
                </div>
                <DataBar score={pm.dataCompleteness.score} label="Profile quality" />
                {pm.dataCompleteness.penaltyNotes.length > 0 && (
                  <ul className="space-y-0.5">
                    {pm.dataCompleteness.penaltyNotes.map((n, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-[0.65rem] text-amber-400/80">
                        <AlertTriangle className="size-3 shrink-0 mt-0.5" />
                        {n}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Calibration */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <TrendingDown className="size-3.5 text-muted-foreground" />
                  <span className="text-xs font-medium text-muted-foreground">Bias Calibration</span>
                  <span className="text-[0.6rem] text-muted-foreground/60">(LLM positivity correction)</span>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                  {[
                    { label: 'Role Fit',   raw: cal.fit.raw,         cal: cal.fit.calibrated,         adj: cal.fit.adjustment },
                    { label: 'Leadership', raw: cal.leadership.raw,  cal: cal.leadership.calibrated,  adj: cal.leadership.adjustment },
                    { label: 'Scenario',   raw: cal.scenario.raw,    cal: cal.scenario.calibrated,    adj: cal.scenario.adjustment },
                    { label: 'Team Fit',   raw: cal.teamFit.raw,     cal: cal.teamFit.calibrated,     adj: cal.teamFit.adjustment },
                  ].map((s) => (
                    <div key={s.label} className="flex items-center justify-between">
                      <span className="text-muted-foreground">{s.label}</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-muted-foreground/50 tabular-nums">{s.raw}</span>
                        <span className="text-muted-foreground/30">-&gt;</span>
                        <span className="font-semibold text-foreground tabular-nums">{s.cal}</span>
                        <span className={cn('text-[0.6rem] tabular-nums', s.adj < 0 ? 'text-red-400' : 'text-green-400')}>
                          {s.adj > 0 ? '+' : ''}{s.adj}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Fact extraction */}
              {pm.factExtraction && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Activity className="size-3.5 text-muted-foreground" />
                    <span className="text-xs font-medium text-muted-foreground">Fact Verification</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-green-400 font-medium">{pm.factExtraction.metricCount} metric facts</span>
                    <span className="text-muted-foreground">·</span>
                    <span className="text-primary font-medium">{pm.factExtraction.verifiableCount} verifiable</span>
                    <span className="text-muted-foreground">·</span>
                    <span className="text-muted-foreground/60">{pm.factExtraction.unverifiableCount} unverified</span>
                  </div>
                  {pm.factExtraction.facts.slice(0, 3).map((f, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-[0.65rem] text-muted-foreground">
                      <span className={cn('shrink-0 font-semibold', f.hasMetric ? 'text-green-400' : 'text-muted-foreground/50')}>
                        {f.hasMetric ? '[M]' : '•'}
                      </span>
                      <span className="leading-snug">{f.fact}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Contradictions */}
              {pm.contradictions && pm.contradictions.hasIssues && (
                <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg p-3 space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle className="size-3.5 text-amber-400" />
                    <span className="text-xs font-medium text-amber-400">
                      Assessment Contradictions ({pm.contradictions.flags.length})
                    </span>
                  </div>
                  {pm.contradictions.flags.map((f, i) => (
                    <div key={i} className="text-[0.65rem] text-amber-300/80">
                      <span className="font-medium">{f.dimension}:</span> {f.issue}
                    </div>
                  ))}
                </div>
              )}

              {/* Benchmark gap */}
              {benchmark && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Target className="size-3.5 text-muted-foreground" />
                    <span className="text-xs font-medium text-muted-foreground">vs Benchmark Target</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-[0.65rem]">
                    {[
                      { label: 'Fit',      actual: r.fitScore,        target: benchmark.idealScores.fit,        threshold: benchmark.gapThresholds.fit },
                      { label: 'Lead',     actual: r.leadershipScore, target: benchmark.idealScores.leadership, threshold: benchmark.gapThresholds.leadership },
                      { label: 'Scenario', actual: r.scenarioScore,   target: benchmark.idealScores.scenario,   threshold: benchmark.gapThresholds.scenario },
                      { label: 'Team',     actual: r.teamFitScore,    target: benchmark.idealScores.teamFit,    threshold: benchmark.gapThresholds.teamFit },
                    ].map((b) => {
                      const gap = Math.round(b.actual - b.target);
                      const isCritical = b.actual < b.threshold;
                      return (
                        <div key={b.label} className="flex items-center justify-between">
                          <span className="text-muted-foreground">{b.label}</span>
                          <span className={cn('font-semibold', isCritical ? 'text-red-400' : gap >= 0 ? 'text-green-400' : 'text-amber-400')}>
                            {gap >= 0 ? '+' : ''}{gap} vs {b.target}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Sensitivity analysis */}
      {rankings.length >= 2 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Activity className="size-4 text-primary" />
            <h4 className="text-sm font-semibold text-foreground">Sensitivity Analysis</h4>
            <span className="text-xs text-muted-foreground">— how rankings change as composite weights shift</span>
          </div>
          <SensitivityMatrix matrix={matrix} />
        </div>
      )}
    </div>
  );
}
