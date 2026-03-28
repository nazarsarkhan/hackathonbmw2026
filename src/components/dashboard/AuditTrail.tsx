import { cn } from '@/lib/utils';
import type { AuditEntry } from '@/types';
import { Brain, UserPlus, SlidersHorizontal, Star, PlayCircle, ClipboardCheck } from 'lucide-react';

interface AuditTrailProps {
  entries: AuditEntry[];
}

const typeConfig: Record<
  AuditEntry['type'],
  { icon: React.ElementType; color: string; bg: string }
> = {
  analysis:  { icon: Brain,              color: 'text-primary',   bg: 'bg-primary/10'   },
  candidate: { icon: UserPlus,           color: 'text-green-400', bg: 'bg-green-500/10' },
  scenario:  { icon: SlidersHorizontal,  color: 'text-amber-400', bg: 'bg-amber-500/10' },
  shortlist: { icon: Star,               color: 'text-purple-400',bg: 'bg-purple-500/10'},
  session:   { icon: PlayCircle,         color: 'text-sky-400',   bg: 'bg-sky-500/10'   },
  export:    { icon: ClipboardCheck,     color: 'text-teal-400',  bg: 'bg-teal-500/10'  },
};

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function AuditTrail({ entries }: AuditTrailProps) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-2">
        <ClipboardCheck className="size-10 opacity-30" />
        <p className="text-sm">No activity recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-1 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Decision Audit Log
        </h3>
        <span className="text-xs text-muted-foreground">{entries.length} events</span>
      </div>

      <div className="relative">
        {/* Vertical timeline line */}
        <div className="absolute left-4 top-2 bottom-2 w-px bg-border" />

        <div className="space-y-1 pl-10">
          {entries.map((entry, i) => {
            const cfg = typeConfig[entry.type] ?? typeConfig.analysis;
            const Icon = cfg.icon;

            return (
              <div
                key={i}
                className={cn(
                  'relative flex items-start gap-3 py-2.5 px-4 rounded-lg transition-colors',
                  i === 0 ? 'bg-card border border-border' : 'hover:bg-muted/50'
                )}
              >
                {/* Timeline dot */}
                <div
                  className={cn(
                    'absolute -left-6 flex items-center justify-center size-5 rounded-full shrink-0 mt-0.5',
                    cfg.bg
                  )}
                >
                  <Icon className={cn('size-2.5', cfg.color)} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={cn('text-xs font-medium', cfg.color)}>{entry.action}</span>
                    {i === 0 && (
                      <span className="text-[0.55rem] bg-primary/10 text-primary px-1.5 py-0.5 rounded uppercase tracking-wider font-semibold">
                        Latest
                      </span>
                    )}
                  </div>
                  {entry.detail && (
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">{entry.detail}</p>
                  )}
                </div>

                <span className="text-[0.6rem] text-muted-foreground/60 shrink-0 tabular-nums">
                  {formatTime(entry.timestamp)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
