import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { runCustomScenario } from '@/agents/customScenarioAgent';
import type { CandidateRanking, CustomScenarioResult } from '@/types';
import { Loader2, Sparkles, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

const EXAMPLE_CHIPS = [
  'BMW acquires a Chinese EV startup',
  'CEO replacement during a recall crisis',
  'New EU battery regulation requires 80% local sourcing by 2027',
  'Major cyberattack on connected vehicle fleet',
  'BMW launches a luxury robotaxi service in 5 cities',
];

interface CustomScenarioBuilderProps {
  rankings: CandidateRanking[];
  result: CustomScenarioResult | null;
  loading: boolean;
  onResult: (result: CustomScenarioResult) => void;
  onLoadingChange: (loading: boolean) => void;
  onAddToScenarios?: (name: string, description: string) => void;
}

export function CustomScenarioBuilder({
  rankings, result, loading, onResult, onLoadingChange, onAddToScenarios,
}: CustomScenarioBuilderProps) {
  const [scenarioText, setScenarioText] = useState('');

  const handleAnalyze = async () => {
    if (!scenarioText.trim() || loading) return;
    onLoadingChange(true);
    try {
      const res = await runCustomScenario(scenarioText.trim(), rankings);
      onResult(res);
    } catch (err) {
      console.error('Custom scenario failed:', err);
    } finally {
      onLoadingChange(false);
    }
  };

  const sortedResults = result
    ? [...result.results].sort((a, b) => b.performanceScore - a.performanceScore)
    : [];

  const maxScore = sortedResults.length > 0 ? sortedResults[0].performanceScore : 100;

  return (
    <div className="space-y-5">
      {/* Input area */}
      <div className="bg-card border border-border rounded-xl p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-1">Custom Scenario Analysis</h3>
          <p className="text-xs text-muted-foreground">
            Describe a hypothetical scenario and see how each candidate would perform.
          </p>
        </div>

        <Textarea
          value={scenarioText}
          onChange={(e) => setScenarioText(e.target.value)}
          placeholder="Describe a hypothetical scenario... e.g., 'BMW faces a sudden 40% drop in EV demand due to government subsidy cuts, forcing a strategic pivot back toward hybrid technology.'"
          className="min-h-[100px] text-sm resize-none"
        />

        {/* Example chips */}
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">Quick examples:</p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_CHIPS.map((chip) => (
              <button
                key={chip}
                onClick={() => setScenarioText(chip)}
                className="text-xs px-3 py-1 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground border border-border/50 transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={handleAnalyze}
            disabled={!scenarioText.trim() || loading}
            className="gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Evaluating {rankings.length} candidates...
              </>
            ) : (
              <>
                <Sparkles className="size-3.5" />
                Analyze All Candidates
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-foreground">{result.scenarioName}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{result.scenarioSummary}</p>
            </div>
            {onAddToScenarios && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onAddToScenarios(result.scenarioName, result.scenarioSummary)}
                className="gap-1.5 text-xs"
              >
                <Plus className="size-3.5" /> Add to Rankings
              </Button>
            )}
          </div>

          {/* Bar chart visualization */}
          <div className="bg-card border border-border rounded-xl p-5 space-y-4">
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Performance Ranking</h4>
            <div className="space-y-3">
              {sortedResults.map((r, i) => {
                const pct = maxScore > 0 ? (r.performanceScore / maxScore) * 100 : 0;
                const scoreColor = r.performanceScore >= 70 ? 'bg-green-500' : r.performanceScore >= 50 ? 'bg-amber-500' : 'bg-red-500';
                return (
                  <div key={r.candidateId} className="flex items-center gap-3">
                    <span className={cn(
                      'flex items-center justify-center size-6 rounded-full text-xs font-bold shrink-0',
                      i === 0 ? 'bg-amber-500/15 text-amber-400' : 'bg-muted text-muted-foreground'
                    )}>{i + 1}</span>
                    <span className="text-sm font-medium w-40 shrink-0 truncate">{r.candidateName}</span>
                    <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={cn('h-full rounded-full transition-all duration-500', scoreColor)}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className={cn(
                      'text-sm font-bold tabular-nums w-8 text-right',
                      r.performanceScore >= 70 ? 'text-green-400' : r.performanceScore >= 50 ? 'text-amber-400' : 'text-red-400'
                    )}>
                      {Math.round(r.performanceScore)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Per-candidate score cards */}
          <div className="space-y-3">
            {sortedResults.map((r) => (
              <div key={r.candidateId} className="bg-card border border-border rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground">{r.candidateName}</span>
                  <Badge className={cn(
                    'text-xs border',
                    r.performanceScore >= 70 ? 'bg-green-500/10 text-green-400 border-green-500/30'
                    : r.performanceScore >= 50 ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    : 'bg-red-500/10 text-red-400 border-red-500/30'
                  )}>
                    {Math.round(r.performanceScore)}/100
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{r.narrative}</p>
                <div className="flex flex-wrap gap-3">
                  {r.keyStrengths && r.keyStrengths.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {r.keyStrengths.map((s, i) => (
                        <span key={i} className="text-[0.6rem] px-1.5 py-0.5 rounded bg-green-500/10 text-green-400 border border-green-500/20">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                  {r.keyRisks && r.keyRisks.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {r.keyRisks.map((risk, i) => (
                        <span key={i} className="text-[0.6rem] px-1.5 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20">
                          {risk}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
