import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import type { DecisionBrief, CandidateRanking, Role } from '@/types';
import { FileDown, FileText, Printer } from 'lucide-react';

interface DecisionBriefTabProps {
  brief: DecisionBrief | null;
  rankings?: CandidateRanking[];
  role?: Role | null;
}

export function DecisionBriefTab({
  brief,
  rankings = [],
  role,
}: DecisionBriefTabProps) {
  void rankings;
  void role;

  if (!brief) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4 text-muted-foreground">
        <FileText className="size-12 text-muted-foreground/60" />
        <p>No decision brief available yet.</p>
      </div>
    );
  }

  const handleExport = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-semibold text-foreground">Decision Brief</h2>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            onClick={handleExport}
            variant="default"
            size="sm"
            className="gap-2 flex-1 sm:flex-none"
          >
            <Printer className="size-4" /> Export Board Report
          </Button>
          <Button
            onClick={handleExport}
            variant="outline"
            size="sm"
            className="gap-2 border-border text-card-foreground hover:text-foreground flex-1 sm:flex-none"
          >
            <FileDown className="size-4" /> <span>Export PDF</span>
          </Button>
        </div>
      </div>

      {/* Executive Summary */}
      <div className="bg-gradient-to-r from-primary/5 to-transparent border border-primary/20 rounded-xl p-6 space-y-3">
        <h3 className="text-sm font-medium text-primary uppercase tracking-wider">Executive Summary</h3>
        <p className="text-card-foreground text-sm leading-relaxed whitespace-pre-line">{brief.executiveSummary}</p>
      </div>

      {/* Role Context */}
      {brief.roleContext && (
        <div className="bg-card border border-border rounded-xl p-6 space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Role Context</h3>
          <p className="text-card-foreground text-sm leading-relaxed whitespace-pre-line">{brief.roleContext}</p>
        </div>
      )}

      <Separator className="bg-border" />

      {/* Candidate Comparisons */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Candidate Comparison</h3>
        {brief.candidateComparisons.map((comp) => (
          <div key={comp.candidateId} className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h4 className="text-foreground font-medium">{comp.candidateName}</h4>
            <p className="text-card-foreground text-sm leading-relaxed">{comp.summary}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <span className="text-xs font-medium text-green-400 uppercase tracking-wider">Pros</span>
                <ul className="space-y-1.5">
                  {comp.pros.map((p, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-card-foreground">
                      <span className="text-green-400 mt-0.5">+</span> {p}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <span className="text-xs font-medium text-red-400 uppercase tracking-wider">Cons</span>
                <ul className="space-y-1.5">
                  {comp.cons.map((c, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-card-foreground">
                      <span className="text-red-400 mt-0.5">-</span> {c}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Separator className="bg-border" />

      {/* Risk Analysis */}
      {brief.riskAnalysis && (
        <div className="bg-card border border-red-500/20 rounded-xl p-6 space-y-3">
          <h3 className="text-sm font-medium text-red-400 uppercase tracking-wider">Risk Analysis</h3>
          <p className="text-card-foreground text-sm leading-relaxed whitespace-pre-line">{brief.riskAnalysis}</p>
        </div>
      )}

      {/* Recommendation */}
      {brief.recommendation && (
        <div className="bg-gradient-to-r from-green-500/5 to-transparent border border-green-500/20 rounded-xl p-6 space-y-3">
          <h3 className="text-sm font-medium text-green-400 uppercase tracking-wider">Recommendation</h3>
          <p className="text-card-foreground text-sm leading-relaxed whitespace-pre-line">{brief.recommendation}</p>
        </div>
      )}

      {/* Shortlist */}
      {brief.shortlist.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Shortlist</h3>
          <div className="space-y-3">
            {brief.shortlist.map((s, i) => (
              <div key={s.candidateId} className="bg-card border border-border rounded-xl p-5 flex items-start gap-4">
                <span className="flex items-center justify-center size-8 rounded-full bg-primary/10 text-primary text-sm font-bold shrink-0">
                  {i + 1}
                </span>
                <div className="space-y-1">
                  <span className="text-foreground font-medium">{s.candidateName}</span>
                  <p className="text-muted-foreground text-sm">{s.rationale}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
