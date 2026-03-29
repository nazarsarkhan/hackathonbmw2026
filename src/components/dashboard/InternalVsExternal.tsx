import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, GitFork, AlertTriangle, CheckCircle2, Clock, DollarSign, BarChart3, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { runInternalVsExternal } from '@/agents/internalVsExternalAgent';
import type { CandidateRanking, Candidate, Role, InternalVsExternalResult } from '@/types';

interface InternalVsExternalProps {
  rankings: CandidateRanking[];
  candidates: Candidate[];
  role: Role | null;
}

const recommendationConfig: Record<
  InternalVsExternalResult['recommendation'],
  { label: string; bgClass: string; textClass: string; borderClass: string }
> = {
  'internal-first': {
    label: 'INTERNAL-FIRST',
    bgClass: 'bg-green-500/10',
    textClass: 'text-green-400',
    borderClass: 'border-green-500/30',
  },
  'external-first': {
    label: 'EXTERNAL-FIRST',
    bgClass: 'bg-blue-500/10',
    textClass: 'text-blue-400',
    borderClass: 'border-blue-500/30',
  },
  balanced: {
    label: 'BALANCED',
    bgClass: 'bg-amber-500/10',
    textClass: 'text-amber-400',
    borderClass: 'border-amber-500/30',
  },
  'insufficient-internal-pipeline': {
    label: 'THIN PIPELINE',
    bgClass: 'bg-red-500/10',
    textClass: 'text-red-400',
    borderClass: 'border-red-500/30',
  },
};

const pipelineGradeConfig: Record<
  InternalVsExternalResult['pipelineGrade'],
  { label: string; bgClass: string; textClass: string; barClass: string; width: string }
> = {
  strong:   { label: 'Strong',   bgClass: 'bg-green-500/10',  textClass: 'text-green-400',  barClass: 'bg-green-500',  width: 'w-full' },
  adequate: { label: 'Adequate', bgClass: 'bg-amber-500/10',  textClass: 'text-amber-400',  barClass: 'bg-amber-500',  width: 'w-2/3'  },
  thin:     { label: 'Thin',     bgClass: 'bg-orange-500/10', textClass: 'text-orange-400', barClass: 'bg-orange-500', width: 'w-1/3'  },
  none:     { label: 'None',     bgClass: 'bg-red-500/10',    textClass: 'text-red-400',    barClass: 'bg-red-500',    width: 'w-0'    },
};

export function InternalVsExternal({ rankings, candidates, role }: InternalVsExternalProps) {
  const [result, setResult] = useState<InternalVsExternalResult | null>(null);
  const [loading, setLoading] = useState(false);

  const hasInternalCandidates = rankings.some((r) => r.isInternal === true);
  const internalCount = rankings.filter((r) => r.isInternal === true).length;
  const externalCount = rankings.filter((r) => r.isInternal !== true).length;

  const handleRunAnalysis = async () => {
    setLoading(true);
    try {
      const analysis = await runInternalVsExternal(rankings, candidates, role);
      setResult(analysis);
    } catch (err) {
      console.error('Internal vs External analysis failed:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!hasInternalCandidates) {
    return (
      <Card className="bg-card border border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <GitFork className="size-4 text-primary" />
            Sourcing Strategy Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-10 gap-4 text-center">
            <Users className="size-10 text-muted-foreground/40" />
            <div className="space-y-1 max-w-md">
              <p className="text-sm font-medium text-muted-foreground">No internal candidates added</p>
              <p className="text-xs text-muted-foreground/70">
                Mark candidates as "Internal BMW employee" in the input step to enable this analysis.
                This feature compares the speed, cost, and risk trade-offs of promoting internally vs. hiring externally.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header card */}
      <Card className="bg-card border border-border">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="space-y-1">
              <p className="text-[0.65rem] font-semibold tracking-widest text-muted-foreground uppercase">
                Use Case 05
              </p>
              <CardTitle className="text-base flex items-center gap-2">
                <GitFork className="size-4 text-primary" />
                Sourcing Strategy Analysis
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Internal vs. External hire recommendation — {internalCount} internal, {externalCount} external candidates
              </p>
            </div>
            <Button
              onClick={handleRunAnalysis}
              disabled={loading}
              className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2 shrink-0"
              size="sm"
            >
              {loading && <Loader2 className="size-4 animate-spin" />}
              {loading ? 'Analysing...' : result ? 'Re-run Analysis' : 'Run Analysis'}
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Recommendation + summary */}
          <Card className="bg-card border border-border">
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Recommendation badge */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                    Recommendation
                  </p>
                  {(() => {
                    const cfg = recommendationConfig[result.recommendation];
                    return (
                      <div className={cn('inline-flex px-4 py-2 rounded-lg border font-bold text-lg', cfg.bgClass, cfg.textClass, cfg.borderClass)}>
                        {cfg.label}
                      </div>
                    );
                  })()}
                  {/* Confidence bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Confidence</span>
                      <span className="font-semibold text-foreground">{Math.round(result.confidence * 100)}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-500"
                        style={{ width: `${result.confidence * 100}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Summary */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                    Executive Summary
                  </p>
                  <p className="text-sm text-card-foreground leading-relaxed">{result.summary}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Speed / Cost / Pipeline metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Speed */}
            <Card className="bg-card border border-border">
              <CardContent className="pt-5 space-y-3">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="size-4" />
                  <span className="text-xs font-semibold uppercase tracking-wide">Time to Hire</span>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <Badge className="bg-blue-500/10 text-blue-400 border border-blue-500/30 text-[0.6rem]">INT</Badge>
                    <span className="text-foreground font-medium">{result.speedEstimate.internal}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <Badge className="bg-muted text-muted-foreground border border-border text-[0.6rem]">EXT</Badge>
                    <span className="text-muted-foreground">{result.speedEstimate.external}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Cost */}
            <Card className="bg-card border border-border">
              <CardContent className="pt-5 space-y-3">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <DollarSign className="size-4" />
                  <span className="text-xs font-semibold uppercase tracking-wide">Estimated Cost</span>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <Badge className="bg-blue-500/10 text-blue-400 border border-blue-500/30 text-[0.6rem] shrink-0">INT</Badge>
                    <span className="text-foreground font-medium text-right">{result.costEstimate.internal}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs gap-2">
                    <Badge className="bg-muted text-muted-foreground border border-border text-[0.6rem] shrink-0">EXT</Badge>
                    <span className="text-muted-foreground text-right">{result.costEstimate.external}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pipeline grade */}
            <Card className="bg-card border border-border">
              <CardContent className="pt-5 space-y-3">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <BarChart3 className="size-4" />
                  <span className="text-xs font-semibold uppercase tracking-wide">Pipeline Grade</span>
                </div>
                {(() => {
                  const pg = pipelineGradeConfig[result.pipelineGrade];
                  return (
                    <div className="space-y-2">
                      <div className={cn('inline-flex px-2.5 py-1 rounded-md text-xs font-semibold border', pg.bgClass, pg.textClass, 'border-transparent')}>
                        {pg.label}
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className={cn('h-full rounded-full transition-all duration-500', pg.barClass, pg.width)} />
                      </div>
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          </div>

          {/* Advantages */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-card border border-border">
              <CardContent className="pt-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Badge className="bg-blue-500/10 text-blue-400 border border-blue-500/30 text-xs">Internal Advantages</Badge>
                </div>
                <ul className="space-y-1.5">
                  {result.internalAdvantages.map((adv, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <CheckCircle2 className="size-3.5 text-blue-400 shrink-0 mt-0.5" />
                      {adv}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border">
              <CardContent className="pt-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Badge className="bg-muted text-muted-foreground border border-border text-xs">External Advantages</Badge>
                </div>
                <ul className="space-y-1.5">
                  {result.externalAdvantages.map((adv, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <CheckCircle2 className="size-3.5 text-muted-foreground shrink-0 mt-0.5" />
                      {adv}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Key risk + pipeline note */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-red-500/5 border border-red-500/20">
              <CardContent className="pt-5 space-y-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="size-4 text-red-400" />
                  <span className="text-xs font-semibold text-red-400 uppercase tracking-wide">Key Risk</span>
                </div>
                <p className="text-sm text-red-300/80 leading-relaxed">{result.keyRisk}</p>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border">
              <CardContent className="pt-5 space-y-2">
                <div className="flex items-center gap-2">
                  <BarChart3 className="size-4 text-muted-foreground" />
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Pipeline Assessment</span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{result.pipelineNote}</p>
              </CardContent>
            </Card>
          </div>

          {/* Per-candidate notes */}
          {result.perCandidateNotes.length > 0 && (
            <Card className="bg-card border border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2 text-muted-foreground">
                  <Users className="size-4" />
                  Per-Candidate Sourcing Notes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {result.perCandidateNotes.map((note) => (
                  <div
                    key={note.candidateId}
                    className="flex items-start gap-3 px-3 py-2.5 rounded-lg bg-muted/40 border border-border"
                  >
                    {note.isInternal ? (
                      <Badge className="bg-blue-500/10 text-blue-400 border border-blue-500/30 text-[0.6rem] shrink-0 mt-0.5">INT</Badge>
                    ) : (
                      <Badge className="bg-muted text-muted-foreground border border-border text-[0.6rem] shrink-0 mt-0.5">EXT</Badge>
                    )}
                    <div className="min-w-0">
                      <span className="text-xs font-medium text-foreground">{note.candidateName}</span>
                      <span className="text-xs text-muted-foreground ml-2 leading-relaxed">— {note.sourcingNote}</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
