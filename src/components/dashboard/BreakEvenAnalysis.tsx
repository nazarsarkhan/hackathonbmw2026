import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp } from 'lucide-react';
import type { CandidateRanking } from '@/types';

interface BreakEvenAnalysisProps {
  rankings: CandidateRanking[];
}

interface BreakEvenResult {
  candidateId: string;
  candidateName: string;
  currentScore: number;
  targetScore: number;
  gap: number;
  minDimension: string;
  minDelta: number;
  allDeltas: { dimension: string; delta: number }[];
}

// Composite = 0.3*fit + 0.2*leadership + 0.3*scenario + 0.2*teamFit
const WEIGHTS = {
  fit:        0.3,
  leadership: 0.2,
  scenario:   0.3,
  teamFit:    0.2,
} as const;

const DIM_LABELS: Record<keyof typeof WEIGHTS, string> = {
  fit:        'Role Fit',
  leadership: 'Leadership',
  scenario:   'Scenario',
  teamFit:    'Team Fit',
};

function computeBreakEven(candidate: CandidateRanking, leader: CandidateRanking): BreakEvenResult {
  const current = {
    fit:        candidate.fitScore,
    leadership: candidate.leadershipScore,
    scenario:   candidate.scenarioScore,
    teamFit:    candidate.teamFitScore,
  };

  const targetOverall = leader.overallScore + 0.01; // need to strictly exceed

  const allDeltas = (Object.keys(WEIGHTS) as Array<keyof typeof WEIGHTS>).map((dim) => {
    const weight = WEIGHTS[dim];
    // How many points does this dimension need to increase to flip?
    // overallScore + weight * delta = targetOverall
    // delta = (targetOverall - candidate.overallScore) / weight
    const delta = (targetOverall - candidate.overallScore) / weight;
    const cappedDelta = Math.min(100 - current[dim], Math.max(0, delta));
    return { dimension: DIM_LABELS[dim], delta: Math.ceil(cappedDelta) };
  });

  // Sort by smallest delta needed (most achievable)
  allDeltas.sort((a, b) => a.delta - b.delta);
  const min = allDeltas[0];

  return {
    candidateId: candidate.candidateId,
    candidateName: candidate.candidateName,
    currentScore: Math.round(candidate.overallScore * 10) / 10,
    targetScore: Math.round(leader.overallScore * 10) / 10,
    gap: Math.round((leader.overallScore - candidate.overallScore) * 10) / 10,
    minDimension: min.dimension,
    minDelta: min.delta,
    allDeltas,
  };
}

export function BreakEvenAnalysis({ rankings }: BreakEvenAnalysisProps) {
  const sorted = useMemo(
    () => [...rankings].sort((a, b) => b.overallScore - a.overallScore),
    [rankings]
  );

  const results = useMemo(() => {
    if (sorted.length < 2) return [];
    const leader = sorted[0];
    return sorted.slice(1).map((c) => computeBreakEven(c, leader));
  }, [sorted]);

  if (results.length === 0) return null;

  const leader = sorted[0];

  return (
    <div className="bg-card border border-border rounded-xl p-5 space-y-4">
      <div className="flex items-center gap-2">
        <TrendingUp className="size-4 text-primary shrink-0" />
        <div>
          <h4 className="text-sm font-semibold text-foreground">Break-Even Analysis</h4>
          <p className="text-xs text-muted-foreground">
            How much each candidate needs to improve to overtake{' '}
            <span className="text-amber-400 font-medium">{leader.candidateName}</span> ({Math.round(leader.overallScore)})
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {results.map((r) => (
          <div key={r.candidateId} className="border border-border rounded-lg p-4 space-y-3">
            {/* Summary line */}
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div>
                <span className="text-sm font-medium text-foreground">{r.candidateName}</span>
                <span className="text-xs text-muted-foreground ml-2">({r.currentScore} pts)</span>
              </div>
              <div className={cn(
                'text-xs font-semibold px-2 py-1 rounded-md',
                r.gap <= 5  ? 'bg-amber-500/10 text-amber-400' :
                r.gap <= 15 ? 'bg-orange-500/10 text-orange-400' :
                              'bg-red-500/10 text-red-400'
              )}>
                -{r.gap} pts behind
              </div>
            </div>

            {/* Callout: easiest path */}
            <div className="bg-primary/5 border border-primary/20 rounded-md px-3 py-2 text-xs">
              <span className="text-muted-foreground">Fastest path: </span>
              <span className="text-foreground font-medium">
                {r.candidateName.split(' ')[0]} needs{' '}
                <span className="text-primary font-bold">+{r.minDelta} pts</span> in{' '}
                <span className="text-primary font-bold">{r.minDimension}</span>{' '}
                to overtake {leader.candidateName.split(' ')[0]}
              </span>
            </div>

            {/* All deltas */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
              {r.allDeltas.map((d) => (
                <div key={d.dimension} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{d.dimension}</span>
                  <span className={cn(
                    'font-semibold tabular-nums',
                    d.delta <= 5  ? 'text-amber-400' :
                    d.delta <= 15 ? 'text-orange-400' :
                                    'text-red-400'
                  )}>
                    {d.delta >= 100 ? 'Impossible' : `+${d.delta} needed`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
