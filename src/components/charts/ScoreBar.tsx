import { cn, scoreBarColor, scoreTextColor } from '@/lib/utils';

interface ScoreBarProps {
  label: string;
  score: number;
  maxScore?: number;
}

export function ScoreBar({ label, score, maxScore = 100 }: ScoreBarProps) {
  const pct = Math.min(100, Math.max(0, (score / maxScore) * 100));

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-muted-foreground w-36 shrink-0 truncate">{label}</span>
      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all duration-500', scoreBarColor(score))}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={cn('text-sm font-semibold w-10 text-right tabular-nums', scoreTextColor(score))}>
        {Math.round(score)}
      </span>
    </div>
  );
}
