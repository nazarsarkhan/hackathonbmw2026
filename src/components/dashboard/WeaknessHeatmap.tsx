import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { Flame } from 'lucide-react';
import type { CandidateRanking } from '@/types';

interface WeaknessHeatmapProps {
  rankings: CandidateRanking[];
}

const DIMENSIONS = [
  { key: 'fitScore' as const,        label: 'Fit' },
  { key: 'leadershipScore' as const, label: 'Leadership' },
  { key: 'scenarioScore' as const,   label: 'Scenario' },
  { key: 'teamFitScore' as const,    label: 'Team Fit' },
];

function cellColor(score: number): string {
  if (score > 70) return 'bg-green-500/15 text-green-400';
  if (score >= 55) return 'bg-amber-500/15 text-amber-400';
  return 'bg-red-500/15 text-red-400';
}

function cellBorder(score: number): string {
  if (score > 70) return 'border-green-500/20';
  if (score >= 55) return 'border-amber-500/20';
  return 'border-red-500/20';
}

export function WeaknessHeatmap({ rankings }: WeaknessHeatmapProps) {
  const sorted = useMemo(
    () => [...rankings].sort((a, b) => b.overallScore - a.overallScore),
    [rankings]
  );

  const insights = useMemo(() => {
    if (sorted.length === 0) return [];
    const msgs: string[] = [];

    DIMENSIONS.forEach((d) => {
      const scores = sorted.map((r) => r[d.key]);
      const below60 = scores.filter((s) => s < 60).length;
      if (below60 > 0 && below60 >= Math.ceil(sorted.length / 2)) {
        msgs.push(`${below60}/${sorted.length} candidates score below 60 on ${d.label} — systematic gap`);
      }
    });

    // Worst shared weakness: dimension with lowest average
    const dimAvgs = DIMENSIONS.map((d) => ({
      label: d.label,
      avg: sorted.reduce((sum, r) => sum + r[d.key], 0) / sorted.length,
    }));
    dimAvgs.sort((a, b) => a.avg - b.avg);
    if (dimAvgs[0].avg < 65) {
      msgs.push(`Shared weakness: ${dimAvgs[0].label} has the lowest average (${Math.round(dimAvgs[0].avg)}/100) across all candidates`);
    }

    return msgs;
  }, [sorted]);

  if (sorted.length === 0) return null;

  return (
    <div className="bg-card border border-border rounded-xl p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Flame className="size-4 text-orange-400 shrink-0" />
        <div>
          <h4 className="text-sm font-semibold text-foreground">Weakness Heatmap</h4>
          <p className="text-xs text-muted-foreground">Score grid across all dimensions — red &lt;55, yellow 55–70, green &gt;70</p>
        </div>
      </div>

      {/* Grid */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr>
              <th className="text-left text-muted-foreground font-medium pb-2 pr-4 min-w-[120px]">Candidate</th>
              {DIMENSIONS.map((d) => (
                <th key={d.key} className="text-center text-muted-foreground font-medium pb-2 px-2 min-w-[80px]">
                  {d.label}
                </th>
              ))}
              <th className="text-center text-muted-foreground font-medium pb-2 px-2 min-w-[80px]">Overall</th>
            </tr>
          </thead>
          <tbody className="space-y-1">
            {sorted.map((r, rank) => (
              <tr key={r.candidateId}>
                <td className="py-1 pr-4">
                  <div className="flex items-center gap-1.5">
                    <span className={cn(
                      'flex items-center justify-center size-5 rounded-full text-[0.6rem] font-bold shrink-0',
                      rank === 0 ? 'bg-amber-500/15 text-amber-400' : 'bg-muted text-muted-foreground'
                    )}>
                      {rank + 1}
                    </span>
                    <span className="text-foreground font-medium truncate max-w-[100px]">{r.candidateName}</span>
                  </div>
                </td>
                {DIMENSIONS.map((d) => {
                  const score = Math.round(r[d.key]);
                  return (
                    <td key={d.key} className="py-1 px-2 text-center">
                      <span className={cn(
                        'inline-block px-2 py-1 rounded-md font-semibold tabular-nums border',
                        cellColor(score),
                        cellBorder(score)
                      )}>
                        {score}
                      </span>
                    </td>
                  );
                })}
                <td className="py-1 px-2 text-center">
                  <span className={cn(
                    'inline-block px-2 py-1 rounded-md font-bold tabular-nums border',
                    cellColor(r.overallScore),
                    cellBorder(r.overallScore)
                  )}>
                    {Math.round(r.overallScore)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm bg-green-500/15 border border-green-500/20 inline-block" />
          <span className="text-muted-foreground">&gt;70 Strong</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm bg-amber-500/15 border border-amber-500/20 inline-block" />
          <span className="text-muted-foreground">55–70 Average</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm bg-red-500/15 border border-red-500/20 inline-block" />
          <span className="text-muted-foreground">&lt;55 Weak</span>
        </div>
      </div>

      {/* Insights */}
      {insights.length > 0 && (
        <div className="space-y-2 border-t border-border pt-3">
          {insights.map((msg, i) => (
            <div key={i} className="flex items-start gap-2 text-xs">
              <span className="size-1.5 rounded-full bg-orange-400 shrink-0 mt-1.5" />
              <span className="text-muted-foreground">{msg}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
