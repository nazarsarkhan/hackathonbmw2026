import { useState, useEffect, useCallback, useMemo } from 'react';
import { CandidateCard } from './CandidateCard';
import { Button } from '@/components/ui/button';
import { exportRankingsCSV } from '@/lib/exportCsv';
import type { CandidateRanking, ScenarioConfig, Role } from '@/types';
import { Download, Star, Keyboard } from 'lucide-react';

interface RankingsTabProps {
  rankings: CandidateRanking[];
  scenarios: ScenarioConfig[];
  role: Role | null;
  shortlistedIds: string[];
  scoreDeltaMap: Record<string, number>;
  onShortlistToggle: (id: string) => void;
  onExport: () => void;
}

export function RankingsTab({
  rankings, scenarios, role, shortlistedIds, scoreDeltaMap,
  onShortlistToggle, onExport,
}: RankingsTabProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const [showShortlistOnly, setShowShortlistOnly] = useState(false);
  const [showHints, setShowHints] = useState(false);

  const sorted = useMemo(() => [...rankings].sort((a, b) => b.overallScore - a.overallScore), [rankings]);
  const rankMap = useMemo(() => Object.fromEntries(sorted.map((r, i) => [r.candidateId, i + 1])), [sorted]);
  const displayed = useMemo(
    () => showShortlistOnly ? sorted.filter((r) => shortlistedIds.includes(r.candidateId)) : sorted,
    [sorted, showShortlistOnly, shortlistedIds]
  );

  // Reset focus when displayed list changes (e.g. shortlist filter toggle)
  useEffect(() => {
    setFocusedIndex(0);
  }, [showShortlistOnly]);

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

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => setShowShortlistOnly((v) => !v)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
            showShortlistOnly
              ? 'bg-purple-500/15 text-purple-400 border-purple-500/30'
              : 'bg-card text-muted-foreground border-border hover:text-foreground'
          }`}
        >
          <Star className={`size-3.5 ${showShortlistOnly ? 'fill-purple-400' : ''}`} />
          Shortlisted
          {shortlistedIds.length > 0 && (
            <span className="ml-0.5 bg-purple-500/20 text-purple-400 rounded-full px-1.5 py-0 text-[0.6rem]">
              {shortlistedIds.length}
            </span>
          )}
        </button>

        <div className="flex-1" />

        <button
          onClick={() => setShowHints((v) => !v)}
          className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground border border-border hover:bg-muted transition-colors"
          title="Keyboard shortcuts"
        >
          <Keyboard className="size-3.5" />
        </button>

        <Button onClick={handleExport} variant="outline" size="sm"
          className="gap-1.5 text-xs h-7 border-border text-muted-foreground hover:text-foreground">
          <Download className="size-3.5" /> Export CSV
        </Button>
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

      {/* Column Headers */}
      <div className="flex items-center gap-4 px-6 text-xs text-muted-foreground font-medium">
        <span className="w-8">#</span>
        <span className="flex-1">Candidate</span>
        <span className="w-32">Overall</span>
        <span className="w-10 text-right">Fit</span>
        <span className="w-10 text-right">Lead</span>
        <span className="w-10 text-right">Scen</span>
        <span className="w-10 text-right">Team</span>
        <span className="w-4" />
      </div>

      {/* Cards */}
      <div className="space-y-2">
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
