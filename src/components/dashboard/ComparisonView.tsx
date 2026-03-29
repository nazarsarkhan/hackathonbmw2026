import { useMemo } from 'react';
import {
  RadarChart as RechartsRadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';
import type { CandidateRanking, LeadershipArchetype } from '@/types';

interface ComparisonViewProps {
  rankings: CandidateRanking[];
  compareIds: string[];
  onClose: () => void;
}

const archetypeColors: Record<LeadershipArchetype, { bg: string; text: string; border: string }> = {
  Visionary:  { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/30' },
  Operator:   { bg: 'bg-blue-500/10',   text: 'text-blue-400',   border: 'border-blue-500/30'   },
  Diplomat:   { bg: 'bg-green-500/10',  text: 'text-green-400',  border: 'border-green-500/30'  },
  Disruptor:  { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/30' },
  Stabilizer: { bg: 'bg-gray-500/10',   text: 'text-gray-400',   border: 'border-gray-500/30'   },
};

const CANDIDATE_COLORS = ['#2563eb', '#f97316'];

const DIMENSIONS = [
  { key: 'fitScore',        label: 'Fit' },
  { key: 'leadershipScore', label: 'Leadership' },
  { key: 'scenarioScore',   label: 'Scenario' },
  { key: 'teamFitScore',    label: 'Team Fit' },
  { key: 'overallScore',    label: 'Overall' },
] as const;

export function ComparisonView({ rankings, compareIds, onClose }: ComparisonViewProps) {
  const [a, b] = useMemo(
    () => compareIds.map((id) => rankings.find((r) => r.candidateId === id)).filter(Boolean) as CandidateRanking[],
    [rankings, compareIds]
  );

  if (!a || !b) return null;

  // Radar overlay data — both candidates on same chart
  const radarData = DIMENSIONS.map((d) => ({
    dimension: d.label,
    [a.candidateName]: Math.round(a[d.key]),
    [b.candidateName]: Math.round(b[d.key]),
  }));

  // Dimension deltas: positive = a is higher
  const dimDiffs = DIMENSIONS.map((d) => {
    const diff = Math.round(a[d.key] - b[d.key]);
    return { label: d.label, diff, aScore: Math.round(a[d.key]), bScore: Math.round(b[d.key]) };
  });

  // Scenario side-by-side
  const aForecasts = a.scenarioAssessment?.forecasts ?? [];
  const bForecasts = b.scenarioAssessment?.forecasts ?? [];
  const scenarioIds = [...new Set([...aForecasts.map((f) => f.scenarioId), ...bForecasts.map((f) => f.scenarioId)])];

  return (
    <div className="bg-card border border-primary/30 rounded-xl p-6 space-y-6 shadow-lg shadow-primary/5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-base font-semibold text-foreground">Side-by-Side Comparison</h3>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium" style={{ color: CANDIDATE_COLORS[0] }}>{a.candidateName}</span>
            <span className="text-muted-foreground text-xs">vs</span>
            <span className="text-sm font-medium" style={{ color: CANDIDATE_COLORS[1] }}>{b.candidateName}</span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-muted"
          title="Close comparison"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Top summary row */}
      <div className="grid grid-cols-2 gap-4">
        {[a, b].map((r, idx) => {
          const archetype = r.leadershipProfile?.primaryArchetype ?? 'Operator';
          const secondaryArchetype = r.leadershipProfile?.secondaryArchetype;
          const ac = archetypeColors[archetype];
          const sac = secondaryArchetype ? archetypeColors[secondaryArchetype] : null;
          return (
            <div
              key={r.candidateId}
              className="bg-background border border-border rounded-lg p-4 space-y-3"
              style={{ borderLeftColor: CANDIDATE_COLORS[idx], borderLeftWidth: 3 }}
            >
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-foreground">{r.candidateName}</span>
                <Badge className={cn('text-xs border', ac.bg, ac.text, ac.border)}>{archetype}</Badge>
                {secondaryArchetype && sac && (
                  <Badge className={cn('text-[0.6rem] border opacity-70', sac.bg, sac.text, sac.border)}>
                    {secondaryArchetype}
                  </Badge>
                )}
              </div>
              <div className="text-2xl font-bold tabular-nums" style={{ color: CANDIDATE_COLORS[idx] }}>
                {Math.round(r.overallScore)}
                <span className="text-xs text-muted-foreground font-normal ml-1">/100</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main content: radar + dimension diffs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Overlaid Radar Chart */}
        <div className="bg-background border border-border rounded-lg p-4">
          <h4 className="text-sm font-medium text-muted-foreground mb-2">Performance Overlay</h4>
          <ResponsiveContainer width="100%" height={260}>
            <RechartsRadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="dimension" tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }} axisLine={false} />
              <Radar
                name={a.candidateName}
                dataKey={a.candidateName}
                stroke={CANDIDATE_COLORS[0]}
                fill={CANDIDATE_COLORS[0]}
                fillOpacity={0.15}
                strokeWidth={2}
              />
              <Radar
                name={b.candidateName}
                dataKey={b.candidateName}
                stroke={CANDIDATE_COLORS[1]}
                fill={CANDIDATE_COLORS[1]}
                fillOpacity={0.15}
                strokeWidth={2}
              />
              <Legend
                wrapperStyle={{ fontSize: 11, color: 'var(--muted-foreground)' }}
              />
            </RechartsRadarChart>
          </ResponsiveContainer>
        </div>

        {/* Dimension diffs */}
        <div className="bg-background border border-border rounded-lg p-4 space-y-3">
          <h4 className="text-sm font-medium text-muted-foreground mb-2">Score Differences</h4>
          {dimDiffs.map((d) => (
            <div key={d.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground font-medium w-20">{d.label}</span>
                <div className="flex items-center gap-3">
                  <span className="tabular-nums font-semibold w-8 text-right" style={{ color: CANDIDATE_COLORS[0] }}>
                    {d.aScore}
                  </span>
                  <span className={cn(
                    'text-[0.65rem] font-bold tabular-nums px-1.5 py-0.5 rounded w-16 text-center',
                    d.diff > 0 ? 'bg-blue-500/10 text-blue-400' : d.diff < 0 ? 'bg-orange-500/10 text-orange-400' : 'bg-muted text-muted-foreground'
                  )}>
                    {d.diff > 0
                      ? `+${d.diff} ${a.candidateName.split(' ')[0]}`
                      : d.diff < 0
                        ? `+${Math.abs(d.diff)} ${b.candidateName.split(' ')[0]}`
                        : 'Tied'}
                  </span>
                  <span className="tabular-nums font-semibold w-8 text-left" style={{ color: CANDIDATE_COLORS[1] }}>
                    {d.bScore}
                  </span>
                </div>
              </div>
              {/* Dual bar */}
              <div className="flex gap-1 h-1.5">
                <div className="flex-1 bg-muted rounded-full overflow-hidden flex justify-end">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${d.aScore}%`, backgroundColor: CANDIDATE_COLORS[0] + '80' }}
                  />
                </div>
                <div className="flex-1 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${d.bScore}%`, backgroundColor: CANDIDATE_COLORS[1] + '80' }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Scenario comparison */}
      {scenarioIds.length > 0 && (
        <div className="bg-background border border-border rounded-lg p-4 space-y-3">
          <h4 className="text-sm font-medium text-muted-foreground">Scenario Scores</h4>
          <div className="space-y-2">
            {scenarioIds.map((sid) => {
              const af = aForecasts.find((f) => f.scenarioId === sid);
              const bf = bForecasts.find((f) => f.scenarioId === sid);
              const name = af?.scenarioName ?? bf?.scenarioName ?? sid;
              const aScore = af?.performanceScore ?? 0;
              const bScore = bf?.performanceScore ?? 0;
              const diff = Math.round(aScore - bScore);
              return (
                <div key={sid} className="flex items-center gap-3 text-xs">
                  <span className="text-muted-foreground truncate flex-1">{name}</span>
                  <span className="tabular-nums font-semibold w-8 text-right" style={{ color: CANDIDATE_COLORS[0] }}>
                    {Math.round(aScore)}
                  </span>
                  <span className={cn(
                    'text-[0.6rem] font-bold px-1.5 py-0.5 rounded w-14 text-center',
                    diff > 0 ? 'bg-blue-500/10 text-blue-400' : diff < 0 ? 'bg-orange-500/10 text-orange-400' : 'bg-muted text-muted-foreground'
                  )}>
                    {diff > 0 ? `+${diff}` : diff < 0 ? `${diff}` : '—'}
                  </span>
                  <span className="tabular-nums font-semibold w-8 text-left" style={{ color: CANDIDATE_COLORS[1] }}>
                    {Math.round(bScore)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Strengths comparison */}
      <div className="grid grid-cols-2 gap-4">
        {[a, b].map((r, idx) => (
          <div key={r.candidateId} className="space-y-2">
            <h4 className="text-xs font-semibold" style={{ color: CANDIDATE_COLORS[idx] }}>{r.candidateName} — Strengths</h4>
            <div className="flex flex-wrap gap-1">
              {(r.assessment?.strengths ?? []).slice(0, 4).map((s, i) => (
                <span key={i} className="text-[0.6rem] px-1.5 py-0.5 rounded bg-green-500/10 text-green-400 border border-green-500/20">
                  {s}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
