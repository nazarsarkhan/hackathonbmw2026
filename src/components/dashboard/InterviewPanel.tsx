import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { generateInterviewQuestions } from '@/agents/interviewAgent';
import type { CandidateRanking, Role, ScenarioConfig, InterviewQuestion } from '@/types';
import { ClipboardList, Loader2, ChevronDown, ChevronRight } from 'lucide-react';

interface InterviewPanelProps {
  ranking: CandidateRanking;
  role: Role;
  scenarios: ScenarioConfig[];
}

const typeConfig: Record<
  InterviewQuestion['type'],
  { label: string; bg: string; text: string; border: string }
> = {
  behavioral: {
    label: 'Behavioral',
    bg: 'bg-purple-500/10',
    text: 'text-purple-400',
    border: 'border-purple-500/30',
  },
  scenario: {
    label: 'Scenario',
    bg: 'bg-blue-500/10',
    text: 'text-blue-400',
    border: 'border-blue-500/30',
  },
  technical: {
    label: 'Technical',
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    border: 'border-amber-500/30',
  },
  'team-fit': {
    label: 'Team Fit',
    bg: 'bg-green-500/10',
    text: 'text-green-400',
    border: 'border-green-500/30',
  },
};

export function InterviewPanel({ ranking, role, scenarios }: InterviewPanelProps) {
  const [questions, setQuestions] = useState<InterviewQuestion[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setOpen(true);
    try {
      const result = await generateInterviewQuestions(ranking, role, scenarios);
      setQuestions(result);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-background border border-border rounded-lg overflow-hidden">
      {/* Header row */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <ClipboardList className="size-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Interview Pack</span>
          {questions && (
            <Badge className="bg-primary/10 text-primary border border-primary/30 text-xs">
              {questions.length} questions
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!questions && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleGenerate}
              disabled={loading}
              className="gap-1.5 text-xs h-7"
            >
              {loading ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <ClipboardList className="size-3" />
              )}
              {loading ? 'Generating…' : 'Generate AI Pack'}
            </Button>
          )}
          {questions && (
            <button
              onClick={() => setOpen((v) => !v)}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              {open ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="px-4 pb-4 space-y-2">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-12 rounded-md bg-muted animate-pulse"
              style={{ animationDelay: `${i * 150}ms` }}
            />
          ))}
        </div>
      )}

      {/* Questions list */}
      {questions && open && (
        <div className="border-t border-border divide-y divide-border">
          {questions.map((q, i) => {
            const tc = typeConfig[q.type];
            const isExpanded = expandedIdx === i;
            return (
              <div key={i} className="px-4 py-3">
                <button
                  className="w-full text-left flex items-start gap-3"
                  onClick={() => setExpandedIdx(isExpanded ? null : i)}
                >
                  <Badge
                    className={cn(
                      'text-[0.6rem] py-0 px-1.5 h-4 shrink-0 mt-0.5 border',
                      tc.bg,
                      tc.text,
                      tc.border
                    )}
                  >
                    {tc.label}
                  </Badge>
                  <span className="text-sm text-foreground leading-snug flex-1">{q.question}</span>
                  {isExpanded ? (
                    <ChevronDown className="size-3.5 text-muted-foreground shrink-0 mt-0.5" />
                  ) : (
                    <ChevronRight className="size-3.5 text-muted-foreground shrink-0 mt-0.5" />
                  )}
                </button>

                {isExpanded && (
                  <div className="mt-2 ml-[3.25rem] space-y-2">
                    <p className="text-xs text-muted-foreground italic leading-relaxed">
                      {q.rationale}
                    </p>
                    {q.followUp && (
                      <div className="flex items-start gap-1.5 bg-muted/50 rounded-md px-3 py-2">
                        <span className="text-[0.6rem] font-semibold text-primary uppercase tracking-wider shrink-0 mt-0.5">
                          Follow-up
                        </span>
                        <span className="text-xs text-card-foreground leading-relaxed">
                          {q.followUp}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
