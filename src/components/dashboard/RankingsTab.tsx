import { useState, useEffect, useCallback, useMemo } from 'react';
import { CandidateCard } from './CandidateCard';
import { ComparisonView } from './ComparisonView';
import { WeaknessHeatmap } from './WeaknessHeatmap';
import { IdealCandidateGhost } from './IdealCandidateGhost';
import { Button } from '@/components/ui/button';
import { exportRankingsCSV } from '@/lib/exportCsv';
import type { CandidateRanking, ScenarioConfig, Role } from '@/types';
import type { BenchmarkProfile } from '@/types/precision';
import { Download, Star, Keyboard, GitCompare, Flame, Ghost } from 'lucide-react';

interface RankingsTabProps {
  rankings: CandidateRanking[];
  scenarios: ScenarioConfig[];
  role: Role | null;
  shortlistedIds: string[];
  scoreDeltaMap: Record<string, number>;
  benchmark?: BenchmarkProfile | null;
  onShortlistToggle: (id: string) => void;
  onExport: () => void;
  onScenariosChange?: (scenarios: ScenarioConfig[]) => void;
}

export function RankingsTab({
  rankings, scenarios, role, shortlistedIds, scoreDeltaMap,
  benchmark, onShortlistToggle, onExport,
  onScenariosChange,
}: RankingsTabProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const [showShortlistOnly, setShowShortlistOnly] = useState(false);
  const [showHints, setShowHints] = useState(false);

  // Compare mode
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showComparison, setShowComparison] = useState(false);

  // Panel visibility
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showIdealGhost, setShowIdealGhost] = useState(true);

  const sorted = useMemo(() => [...rankings].sort((a, b) => b.overallScore - a.overallScore), [rankings]);
  const rankMap = useMemo(() => Object.fromEntries(sorted.map((r, i) => [r.candidateId, i + 1])), [sorted]);
  const displayed = useMemo(
    () => showShortlistOnly ? sorted.filter((r) => shortlistedIds.includes(r.candidateId)) : sorted,
    [sorted, showShortlistOnly, shortlistedIds]
  );

  // Reset focus when displayed list changes
  useEffect(() => {
    setFocusedIndex(0);
  }, [showShortlistOnly]);

  // Auto-show comparison when 2 selected
  useEffect(() => {
    if (compareIds.length === 2) {
      setShowComparison(true);
    }
  }, [compareIds]);

  const handleCompareToggle = useCallback((id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id]; // replace oldest
      return [...prev, id];
    });
  }, []);

  // ── Keyboard shortcuts ──────────────────────────────────────────────────
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      switch (e.key) {
        case 'j':
        case 'ArrowDown':
          e.preventDefault();
          setFocusedIndex((i) => Math.min(i + 1, displayed.length - 1));
          break;
        case 'k':
        case 'ArrowUp':
          e.preventDefault();
          setFocusedIndex((i) => Math.max(i - 1, 0));
          break;
        case 'Enter':
        case ' ': {
          e.preventDefault();
          const current = displayed[focusedIndex];
          if (current) {
            setExpandedId((prev) =>
              prev === current.candidateId ? null : current.candidateId
            );
          }
          break;
        }
        case 's': {
          const current = displayed[focusedIndex];
          if (current) onShortlistToggle(current.candidateId);
          break;
        }
        case 'Escape':
          setExpandedId(null);
          break;
      }
    },
    [displayed, focusedIndex, onShortlistToggle]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const handleExport = () => {
    exportRankingsCSV(rankings, scenarios);
    onExport();
  };

  void onScenariosChange;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        {/* Filter buttons group */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowShortlistOnly((v) => !v)}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              showShortlistOnly
                ? 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                : 'bg-card text-muted-foreground border-border hover:text-foreground'
            }`}
          >
            <Star className={`size-3.5 ${showShortlistOnly ? 'fill-purple-400' : ''}`} />
            <span className="hidden sm:inline">Shortlisted</span>
            {shortlistedIds.length > 0 && (
              <span className="bg-purple-500/20 text-purple-400 rounded-full px-1.5 py-0 text-[0.6rem]">
                {shortlistedIds.length}
              </span>
            )}
          </button>

          {/* Compare mode indicator */}
          {compareIds.length > 0 && (
            <button
              onClick={() => { setShowComparison(true); }}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                compareIds.length === 2
                  ? 'bg-primary/15 text-primary border-primary/30'
                  : 'bg-card text-muted-foreground border-border'
              }`}
            >
              <GitCompare className="size-3.5" />
              <span className="hidden sm:inline">Compare</span> ({compareIds.length}/2)
              <button
                onClick={(e) => { e.stopPropagation(); setCompareIds([]); setShowComparison(false); }}
                className="ml-0.5 text-muted-foreground hover:text-foreground"
              >
                ×
              </button>
            </button>
          )}

          {/* Heatmap toggle */}
          <button
            onClick={() => setShowHeatmap((v) => !v)}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              showHeatmap
                ? 'bg-orange-500/15 text-orange-400 border-orange-500/30'
                : 'bg-card text-muted-foreground border-border hover:text-foreground'
            }`}
          >
            <Flame className="size-3.5" /> <span className="hidden sm:inline">Heatmap</span>
          </button>

          {/* Ideal candidate ghost toggle */}
          {benchmark && (
            <button
              onClick={() => setShowIdealGhost((v) => !v)}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                showIdealGhost
                  ? 'bg-primary/15 text-primary border-primary/30'
                  : 'bg-card text-muted-foreground border-border hover:text-foreground'
              }`}
            >
              <Ghost className="size-3.5" /> <span className="hidden sm:inline">Ideal</span>
            </button>
          )}
        </div>

        {/* Action buttons group — always stays on the right */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setShowHints((v) => !v)}
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground border border-border hover:bg-muted transition-colors"
            title="Keyboard shortcuts"
          >
            <Keyboard className="size-3.5" />
          </button>

          <Button onClick={handleExport} variant="outline" size="sm"
            className="gap-1.5 text-xs h-7 border-border text-muted-foreground hover:text-foreground">
            <Download className="size-3.5" /> <span className="hidden sm:inline">Export CSV</span>
          </Button>
        </div>
      </div>

      {/* Keyboard hints */}
      {showHints && (
        <div className="bg-muted/50 border border-border rounded-lg px-4 py-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            ['J / ↓', 'Next candidate'],
            ['K / ↑', 'Previous candidate'],
            ['Enter / Space', 'Expand / collapse'],
            ['S', 'Toggle shortlist'],
          ].map(([key, desc]) => (
            <div key={key} className="flex items-center gap-2 text-xs">
              <kbd className="px-1.5 py-0.5 bg-card border border-border rounded text-[0.6rem] font-mono text-foreground">
                {key}
              </kbd>
              <span className="text-muted-foreground">{desc}</span>
            </div>
          ))}
        </div>
      )}

      {/* Compare hint */}
      {compareIds.length === 0 && (
        <p className="text-[0.65rem] text-muted-foreground/60 flex items-center gap-1">
          <GitCompare className="size-3" />
          Click the compare icon on any two candidates to view a side-by-side analysis
        </p>
      )}

      {/* Comparison panel */}
      {showComparison && compareIds.length === 2 && (
        <ComparisonView
          rankings={rankings}
          compareIds={compareIds}
          onClose={() => { setShowComparison(false); setCompareIds([]); }}
        />
      )}

      {/* Weakness heatmap panel */}
      {showHeatmap && rankings.length >= 1 && (
        <WeaknessHeatmap rankings={rankings} />
      )}

      {/* Column Headers */}
      <div className="flex items-center gap-2 sm:gap-4 px-3 sm:px-6 text-xs text-muted-foreground font-medium">
        <span className="w-8 shrink-0">#</span>
        <span className="flex-1">Candidate</span>
        <span className="w-20 sm:w-32 shrink-0">Overall</span>
        <span className="hidden md:inline w-10 text-right shrink-0">Fit</span>
        <span className="hidden md:inline w-10 text-right shrink-0">Lead</span>
        <span className="hidden md:inline w-10 text-right shrink-0">Scen</span>
        <span className="hidden md:inline w-10 text-right shrink-0">Team</span>
        <span className="w-4 shrink-0" />
      </div>

      {/* Cards */}
      <div className="space-y-2">
        {/* Ideal candidate ghost profile */}
        {showIdealGhost && benchmark && !showShortlistOnly && (
          <IdealCandidateGhost benchmark={benchmark} rankings={sorted} />
        )}

        {displayed.map((r, i) => (
          <CandidateCard
            key={r.candidateId}
            ranking={r}
            rank={rankMap[r.candidateId]}
            expanded={expandedId === r.candidateId}
            isFocused={i === focusedIndex}
            isShortlisted={shortlistedIds.includes(r.candidateId)}
            scoreDelta={scoreDeltaMap[r.candidateId] ?? 0}
            role={role}
            scenarios={scenarios}
            isCompareSelected={compareIds.includes(r.candidateId)}
            onCompareToggle={() => handleCompareToggle(r.candidateId)}
            onToggle={() => {
              setExpandedId(expandedId === r.candidateId ? null : r.candidateId);
              setFocusedIndex(i);
            }}
            onShortlistToggle={() => onShortlistToggle(r.candidateId)}
          />
        ))}
      </div>

      {displayed.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          {showShortlistOnly ? 'No shortlisted candidates.' : 'No rankings available yet.'}
        </div>
      )}
    </div>
  );
}
