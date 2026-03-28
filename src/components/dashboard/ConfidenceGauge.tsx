import { cn } from '@/lib/utils';
import type { CandidateRanking } from '@/types';

interface ConfidenceGaugeProps {
  rankings: CandidateRanking[];
}

/** Derives recommendation confidence purely from score spread — zero AI calls. */
export function calculateConfidence(rankings: CandidateRanking[]): {
  score: number;
  label: string;
  rationale: string;
} {
  if (rankings.length === 0) return { score: 0, label: 'No data', rationale: '' };

  const sorted = [...rankings].sort((a, b) => b.overallScore - a.overallScore);
  const top = sorted[0];

  if (sorted.length === 1) {
    return {
      score: Math.round(top.overallScore),
      label: 'Single candidate',
      rationale: 'Only one candidate assessed.',
    };
  }

  const gap = top.overallScore - sorted[1].overallScore; // spread between #1 and #2
  const topScore = top.overallScore;
  const dataCompleteness = top.assessment.dimensions.length > 0 ? 10 : 0;

  // Formula: gap (×2 weight) + top score contribution + completeness bonus
  const raw = Math.min(100, gap * 2.5 + (topScore - 50) * 0.6 + dataCompleteness);
  const score = Math.max(0, Math.round(raw));

  const label =
    score >= 80 ? 'High confidence' :
    score >= 60 ? 'Moderate confidence' :
    score >= 40 ? 'Low confidence' : 'Inconclusive';

  const rationale =
    score >= 80
      ? `${top.candidateName} leads by ${gap.toFixed(1)} pts with strong supporting scores.`
      : score >= 60
      ? `${top.candidateName} leads but the margin is moderate — further screening recommended.`
      : `Scores are close — consider additional assessment or reference checks before deciding.`;

  return { score, label, rationale };
}

export function ConfidenceGauge({ rankings }: ConfidenceGaugeProps) {
  const { score, label, rationale } = calculateConfidence(rankings);

  const color =
    score >= 80 ? 'text-green-400' :
    score >= 60 ? 'text-amber-400' :
    score >= 40 ? 'text-orange-400' : 'text-red-400';

  const barColor =
    score >= 80 ? 'bg-green-500' :
    score >= 60 ? 'bg-amber-500' :
    score >= 40 ? 'bg-orange-500' : 'bg-red-500';

  // SVG arc gauge
  const r = 28;
  const cx = 36;
  const cy = 36;
  const circumference = Math.PI * r; // half-circle
  const dashOffset = circumference * (1 - score / 100);

  return (
    <div className="flex items-center gap-4 bg-card border border-border rounded-xl px-5 py-4">
      {/* Arc gauge */}
      <div className="relative shrink-0" style={{ width: 72, height: 44 }}>
        <svg width={72} height={44} viewBox="0 0 72 44">
          {/* Track */}
          <path
            d={`M 8 36 A ${r} ${r} 0 0 1 64 36`}
            fill="none"
            stroke="hsl(var(--muted))"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Fill */}
          <path
            d={`M 8 36 A ${r} ${r} 0 0 1 64 36`}
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={`${circumference}`}
            strokeDashoffset={dashOffset}
            className={cn('transition-all duration-500', color)}
            style={{ transformOrigin: `${cx}px ${cy}px`, transform: 'scaleX(-1)' }}
          />
        </svg>
        <div className="absolute bottom-0 left-0 right-0 flex justify-center">
          <span className={cn('text-sm font-bold tabular-nums', color)}>{score}</span>
        </div>
      </div>

      {/* Text */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className={cn('text-xs font-semibold', color)}>{label}</span>
          <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
            <div
              className={cn('h-full rounded-full transition-all duration-500', barColor)}
              style={{ width: `${score}%` }}
            />
          </div>
        </div>
        <p className="text-[0.65rem] text-muted-foreground mt-0.5 leading-snug">{rationale}</p>
      </div>
    </div>
  );
}
