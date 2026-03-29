import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import type { CandidateRanking } from '@/types';
import type { BenchmarkProfile } from '@/types/precision';
import { Star } from 'lucide-react';

interface IdealCandidateGhostProps {
  benchmark: BenchmarkProfile;
  rankings: CandidateRanking[];
}

const archetypeColors: Record<string, { bg: string; text: string; border: string }> = {
  Visionary:  { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/30' },
  Operator:   { bg: 'bg-blue-500/10',   text: 'text-blue-400',   border: 'border-blue-500/30'   },
  Diplomat:   { bg: 'bg-green-500/10',  text: 'text-green-400',  border: 'border-green-500/30'  },
  Disruptor:  { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/30' },
  Stabilizer: { bg: 'bg-gray-500/10',   text: 'text-gray-400',   border: 'border-gray-500/30'   },
};

export function IdealCandidateGhost({ benchmark, rankings }: IdealCandidateGhostProps) {
  const { idealScores, idealArchetype, mustHaveTraits } = benchmark;
  const ac = archetypeColors[idealArchetype] ?? archetypeColors.Visionary;

  const idealOverall =
    idealScores.fit * 0.3 +
    idealScores.leadership * 0.2 +
    idealScores.scenario * 0.3 +
    idealScores.teamFit * 0.2;

  // Calculate gaps from each real candidate
  const gapInfo = rankings
    .slice(0, 3)
    .map((r) => {
      const gap = Math.round(idealOverall - r.overallScore);
      return { name: r.candidateName, gap };
    })
    .filter((g) => g.gap > 0);

  return (
    <div className={cn(
      'border-2 border-dashed border-primary/30 rounded-xl overflow-hidden bg-primary/2',
    )}>
      <div className="flex items-center gap-2 sm:gap-4 px-3 sm:px-6 py-3 sm:py-4">
        {/* Rank bubble — special ghost */}
        <span className="flex items-center justify-center size-8 rounded-full bg-primary/10 text-primary ring-1 ring-primary/30 text-sm shrink-0">
          <Star className="size-3.5 fill-primary" />
        </span>

        {/* Name + badges */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-foreground font-medium">Ideal Candidate Profile</span>
            <Badge className="text-xs border bg-primary/10 text-primary border-primary/30">Benchmark</Badge>
            <Badge className={cn('text-xs border', ac.bg, ac.text, ac.border)}>{idealArchetype}</Badge>
            {mustHaveTraits?.slice(0, 3).map((trait, i) => (
              <Badge key={i} className="text-xs border bg-green-500/10 text-green-400 border-green-500/30">
                {trait}
              </Badge>
            ))}
          </div>
          {gapInfo.length > 0 && (
            <div className="flex flex-wrap gap-3 mt-1">
              {gapInfo.map(({ name, gap }) => (
                <span key={name} className="text-[0.65rem] text-muted-foreground">
                  {name} is{' '}
                  <span className="text-amber-400 font-medium">{gap} pts</span> below ideal
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Scores */}
        <div className="flex items-center gap-3 sm:gap-6 shrink-0">
          {/* Overall */}
          <div className="w-20 sm:w-32">
            <div className="flex items-center gap-2">
              <div className="hidden sm:block flex-1 h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary/60 transition-all duration-300"
                  style={{ width: `${idealOverall}%` }}
                />
              </div>
              <span className="text-sm font-bold tabular-nums w-8 text-right text-primary">
                {Math.round(idealOverall)}
              </span>
            </div>
          </div>
          <span className="hidden md:inline text-xs text-primary/70 w-10 text-right tabular-nums">{idealScores.fit}</span>
          <span className="hidden md:inline text-xs text-primary/70 w-10 text-right tabular-nums">{idealScores.leadership}</span>
          <span className="hidden md:inline text-xs text-primary/70 w-10 text-right tabular-nums">{idealScores.scenario}</span>
          <span className="hidden md:inline text-xs text-primary/70 w-10 text-right tabular-nums">{idealScores.teamFit}</span>
          {/* Spacer to align with candidate card action buttons */}
          <div className="w-4" />
        </div>
      </div>
    </div>
  );
}
