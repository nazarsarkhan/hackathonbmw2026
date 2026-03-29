import { useMemo } from 'react';
import { cn, scoreBarColor, scoreTextColor } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { ScoreBar } from '@/components/charts/ScoreBar';
import { RadarChart } from '@/components/charts/RadarChart';
import { InterviewPanel } from './InterviewPanel';
import type { CandidateRanking, LeadershipArchetype, Role, ScenarioConfig } from '@/types';
import { ChevronDown, ChevronUp, Globe, AlertTriangle, Star, GitCompare } from 'lucide-react';

interface CandidateCardProps {
  ranking: CandidateRanking;
  rank: number;
  expanded: boolean;
  isFocused: boolean;
  isShortlisted: boolean;
  scoreDelta: number;
  role: Role | null;
  scenarios: ScenarioConfig[];
  onToggle: () => void;
  onShortlistToggle: () => void;
  isCompareSelected?: boolean;
  onCompareToggle?: () => void;
}

const archetypeColors: Record<LeadershipArchetype, { bg: string; text: string; border: string }> = {
  Visionary: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/30' },
  Operator:  { bg: 'bg-blue-500/10',   text: 'text-blue-400',   border: 'border-blue-500/30'   },
  Diplomat:  { bg: 'bg-green-500/10',  text: 'text-green-400',  border: 'border-green-500/30'  },
  Disruptor: { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/30' },
  Stabilizer:{ bg: 'bg-gray-500/10',   text: 'text-gray-400',   border: 'border-gray-500/30'   },
};

const ARCHETYPES: LeadershipArchetype[] = ['Visionary', 'Operator', 'Diplomat', 'Disruptor', 'Stabilizer'];

// ── Red Flags (pure data, no AI) ─────────────────────────────────────────────
interface RedFlag { signal: string; severity: 'high' | 'medium' }

function deriveRedFlags(ranking: CandidateRanking): RedFlag[] {
  const flags: RedFlag[] = [];
  if (ranking.fitScore < 40)      flags.push({ signal: `Critical role fit gap (${Math.round(ranking.fitScore)}/100)`, severity: 'high' });
  else if (ranking.fitScore < 60) flags.push({ signal: `Below-average role fit (${Math.round(ranking.fitScore)}/100)`, severity: 'medium' });
  if (ranking.leadershipScore < 40)      flags.push({ signal: `Weak leadership indicators (${Math.round(ranking.leadershipScore)}/100)`, severity: 'high' });
  else if (ranking.leadershipScore < 55) flags.push({ signal: `Leadership below target (${Math.round(ranking.leadershipScore)}/100)`, severity: 'medium' });
  if (ranking.scenarioScore < 50)  flags.push({ signal: `Low scenario resilience (${Math.round(ranking.scenarioScore)}/100)`, severity: 'high' });
  if (ranking.teamFitScore < 50)   flags.push({ signal: `Team compatibility risk (${Math.round(ranking.teamFitScore)}/100)`, severity: 'medium' });
  ranking.teamDynamics?.frictionRisks?.slice(0, 2).forEach((r) => r && flags.push({ signal: r, severity: 'medium' }));
  ranking.assessment?.risks?.slice(0, 2).forEach((r) => r && flags.push({ signal: r, severity: 'medium' }));
  return flags.slice(0, 6);
}

export function CandidateCard({
  ranking, rank, expanded, isFocused, isShortlisted, scoreDelta,
  role, scenarios, onToggle, onShortlistToggle,
  isCompareSelected, onCompareToggle,
}: CandidateCardProps) {
  const archetype = ranking.leadershipProfile?.primaryArchetype ?? 'Operator';
  const secondaryArchetype = ranking.leadershipProfile?.secondaryArchetype;
  const ac = archetypeColors[archetype];
  const sac = secondaryArchetype ? archetypeColors[secondaryArchetype] : null;
  const redFlags = useMemo(() => deriveRedFlags(ranking), [ranking]);
  const highRiskCount = redFlags.filter((f) => f.severity === 'high').length;
  const isWebResearched = ranking.candidateSource === 'web-research';
  const isInternal = ranking.isInternal === true;
  const resilience = ranking.scenarioAssessment?.overallResilience;

  const radarData = [
    { dimension: 'Fit',        score: ranking.fitScore },
    { dimension: 'Leadership', score: ranking.leadershipScore },
    { dimension: 'Scenario',   score: ranking.scenarioScore },
    { dimension: 'Team Fit',   score: ranking.teamFitScore },
    { dimension: 'Overall',    score: ranking.overallScore },
  ];

  const archetypeScores = ranking.leadershipProfile?.archetypeScores;

  return (
    <div className={cn(
      'bg-card border rounded-xl overflow-hidden transition-all',
      isFocused ? 'border-primary/50 shadow-sm shadow-primary/10' : 'border-border',
      isCompareSelected && 'ring-2 ring-primary/40',
    )}>
      {/* ── Collapsed row ── */}
      <div className="flex items-center gap-2 sm:gap-4 px-3 sm:px-6 py-3 sm:py-4">
        {/* Rank bubble */}
        <span className={cn(
          'flex items-center justify-center size-8 rounded-full text-sm font-bold shrink-0',
          rank === 1 && 'bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30',
          rank === 2 && 'bg-gray-400/10 text-gray-400 ring-1 ring-gray-400/30',
          rank === 3 && 'bg-orange-700/10 text-orange-400 ring-1 ring-orange-500/30',
          rank > 3 && 'bg-muted text-muted-foreground',
        )}>{rank}</span>

        {/* Name + badges — clickable to expand */}
        <button className="flex-1 min-w-0 text-left hover:opacity-80 transition-opacity" onClick={onToggle}>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-foreground font-medium truncate">{ranking.candidateName}</span>
            {/* Primary archetype */}
            <Badge className={cn('text-xs border', ac.bg, ac.text, ac.border)}>{archetype}</Badge>
            {/* Secondary archetype — smaller, muted */}
            {secondaryArchetype && sac && (
              <Badge className={cn('text-[0.6rem] border opacity-70', sac.bg, sac.text, sac.border)}>
                {secondaryArchetype}
              </Badge>
            )}
            {/* Resilience badge */}
            {resilience !== undefined && (
              <Badge className={cn(
                'text-xs border gap-1',
                resilience >= 70 ? 'bg-green-500/10 text-green-400 border-green-500/30'
                  : resilience >= 50 ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  : 'bg-red-500/10 text-red-400 border-red-500/30'
              )}>
                Resilience {Math.round(resilience)}
              </Badge>
            )}
            {/* Internal / External source badge */}
            {isInternal ? (
              <Badge className="text-xs border bg-blue-500/10 text-blue-400 border-blue-500/30">INT</Badge>
            ) : (
              <Badge className="text-xs border bg-muted text-muted-foreground border-border">EXT</Badge>
            )}
            {isWebResearched && (
              <Badge className="text-xs border bg-sky-500/10 text-sky-400 border-sky-500/30 gap-0.5">
                <Globe className="size-2.5" /> Web
              </Badge>
            )}
            {highRiskCount > 0 && (
              <Badge className="text-xs border bg-red-500/10 text-red-400 border-red-500/30 gap-0.5">
                <AlertTriangle className="size-2.5" />
                {highRiskCount} risk{highRiskCount > 1 ? 's' : ''}
              </Badge>
            )}
            {isShortlisted && (
              <Badge className="text-xs border bg-purple-500/10 text-purple-400 border-purple-500/30 gap-0.5">
                <Star className="size-2.5 fill-purple-400" /> Shortlisted
              </Badge>
            )}
          </div>
        </button>

        {/* Score columns */}
        <div className="flex items-center gap-3 sm:gap-6 shrink-0">
          {/* Overall with delta */}
          <div className="w-20 sm:w-32">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden hidden sm:block">
                <div className={cn('h-full rounded-full transition-all duration-300', scoreBarColor(ranking.overallScore))}
                  style={{ width: `${ranking.overallScore}%` }} />
              </div>
              <div className="flex items-center gap-1">
                <span className={cn('text-sm font-bold tabular-nums text-right', scoreTextColor(ranking.overallScore))}>
                  {Math.round(ranking.overallScore)}
                </span>
                {/* Score delta indicator */}
                {scoreDelta !== 0 && (
                  <span className={cn(
                    'text-[0.6rem] font-semibold tabular-nums hidden sm:inline',
                    scoreDelta > 0 ? 'text-green-400' : 'text-red-400'
                  )}>
                    {scoreDelta > 0 ? '+' : ''}{scoreDelta.toFixed(1)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <span className="hidden md:inline text-xs text-muted-foreground w-10 text-right tabular-nums">{Math.round(ranking.fitScore)}</span>
          <span className="hidden md:inline text-xs text-muted-foreground w-10 text-right tabular-nums">{Math.round(ranking.leadershipScore)}</span>
          <span className="hidden md:inline text-xs text-muted-foreground w-10 text-right tabular-nums">{Math.round(ranking.scenarioScore)}</span>
          <span className="hidden md:inline text-xs text-muted-foreground w-10 text-right tabular-nums">{Math.round(ranking.teamFitScore)}</span>

          {/* Compare toggle */}
          {onCompareToggle && (
            <button
              onClick={(e) => { e.stopPropagation(); onCompareToggle(); }}
              className={cn(
                'flex items-center justify-center size-7 rounded-md transition-colors',
                isCompareSelected
                  ? 'text-primary bg-primary/10'
                  : 'text-muted-foreground/40 hover:text-muted-foreground'
              )}
              title={isCompareSelected ? 'Remove from comparison' : 'Add to comparison'}
            >
              <GitCompare className="size-3.5" />
            </button>
          )}

          {/* Shortlist toggle */}
          <button
            onClick={(e) => { e.stopPropagation(); onShortlistToggle(); }}
            className={cn(
              'flex items-center justify-center size-7 rounded-md transition-colors',
              isShortlisted
                ? 'text-purple-400 hover:text-purple-300'
                : 'text-muted-foreground/40 hover:text-muted-foreground'
            )}
            title={isShortlisted ? 'Remove from shortlist (S)' : 'Add to shortlist (S)'}
          >
            <Star className={cn('size-3.5', isShortlisted && 'fill-purple-400')} />
          </button>

          <button onClick={onToggle} className="text-muted-foreground hover:text-foreground transition-colors">
            {expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </button>
        </div>
      </div>

      {/* ── Expanded panel ── */}
      {expanded && (
        <div className="border-t border-border px-3 py-4 sm:px-6 sm:py-6 space-y-6">
          {/* Red Flags */}
          {redFlags.length > 0 && (
            <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-4 space-y-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="size-4 text-red-400" />
                <h4 className="text-sm font-medium text-red-400">Risk Signals</h4>
                <span className="text-xs text-muted-foreground">— derived from assessment data, no AI</span>
              </div>
              <ul className="space-y-1.5">
                {redFlags.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs">
                    <span className={cn('size-1.5 rounded-full shrink-0 mt-1.5', f.severity === 'high' ? 'bg-red-400' : 'bg-amber-400')} />
                    <span className={f.severity === 'high' ? 'text-red-300' : 'text-amber-300/80'}>{f.signal}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-background border border-border rounded-lg p-4">
              <h4 className="text-sm font-medium text-muted-foreground mb-2">Performance Profile</h4>
              <RadarChart data={radarData} />
            </div>
            <div className="bg-background border border-border rounded-lg p-4 space-y-3">
              <h4 className="text-sm font-medium text-muted-foreground mb-2">Dimension Scores</h4>
              {ranking.assessment?.dimensions?.map((d) => (
                <ScoreBar key={d.dimension} label={d.dimension} score={d.score} />
              ))}
              {(!ranking.assessment?.dimensions || ranking.assessment.dimensions.length === 0) && (
                <>
                  <ScoreBar label="Fit" score={ranking.fitScore} />
                  <ScoreBar label="Leadership" score={ranking.leadershipScore} />
                  <ScoreBar label="Scenario Resilience" score={ranking.scenarioScore} />
                  <ScoreBar label="Team Fit" score={ranking.teamFitScore} />
                </>
              )}
            </div>
          </div>

          {/* Archetype scores — horizontal mini bars */}
          {archetypeScores && (
            <div className="bg-background border border-border rounded-lg p-4 space-y-3">
              <h4 className="text-sm font-medium text-muted-foreground mb-2">Archetype Scores</h4>
              <div className="space-y-2">
                {ARCHETYPES.map((a) => {
                  const score = archetypeScores[a] ?? 0;
                  const ac2 = archetypeColors[a];
                  const isPrimary = a === archetype;
                  const isSecondary = a === secondaryArchetype;
                  return (
                    <div key={a} className="flex items-center gap-3">
                      <span className={cn(
                        'text-xs w-20 shrink-0',
                        isPrimary ? ac2.text + ' font-semibold' : isSecondary ? ac2.text + ' opacity-80' : 'text-muted-foreground'
                      )}>
                        {a}
                        {isPrimary && <span className="ml-1 text-[0.55rem] opacity-60">1°</span>}
                        {isSecondary && !isPrimary && <span className="ml-1 text-[0.55rem] opacity-60">2°</span>}
                      </span>
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className={cn(
                            'h-full rounded-full transition-all duration-300',
                            isPrimary ? 'bg-primary' : isSecondary ? 'opacity-60' : 'bg-muted-foreground/30',
                            !isPrimary && isSecondary && ac2.text.replace('text-', 'bg-')
                          )}
                          style={{
                            width: `${score}%`,
                            backgroundColor: isPrimary ? undefined : isSecondary ? undefined : undefined,
                          }}
                        />
                      </div>
                      <span className="text-xs tabular-nums w-7 text-right text-muted-foreground">{Math.round(score)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Leadership Style */}
          {ranking.leadershipProfile?.leadershipStyle && (
            <div className="bg-background border border-border rounded-lg p-4">
              <h4 className="text-sm font-medium text-muted-foreground mb-2">Leadership Style</h4>
              <p className="text-card-foreground text-sm leading-relaxed">{ranking.leadershipProfile.leadershipStyle}</p>
            </div>
          )}

          {/* Scenario Drilldown */}
          {ranking.scenarioAssessment?.forecasts && ranking.scenarioAssessment.forecasts.length > 0 && (
            <div className="bg-background border border-border rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium text-muted-foreground">Scenario Analysis</h4>
                {resilience !== undefined && (
                  <span className={cn(
                    'text-xs font-semibold px-2 py-0.5 rounded-full',
                    resilience >= 70 ? 'bg-green-500/10 text-green-400' : resilience >= 50 ? 'bg-amber-500/10 text-amber-400' : 'bg-red-500/10 text-red-400'
                  )}>
                    Overall Resilience: {Math.round(resilience)}
                  </span>
                )}
              </div>
              <div className="space-y-4">
                {ranking.scenarioAssessment.forecasts.map((f) => (
                  <div key={f.scenarioId} className="border border-border rounded-lg p-3 space-y-2">
                    {/* Header */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-sm font-medium text-foreground">{f.scenarioName}</span>
                      <div className="flex items-center gap-2">
                        <span className={cn(
                          'text-xs font-bold tabular-nums',
                          f.performanceScore >= 70 ? 'text-green-400' : f.performanceScore >= 50 ? 'text-amber-400' : 'text-red-400'
                        )}>
                          {Math.round(f.performanceScore)}/100
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {Math.round(f.confidence * 100)}% confidence
                        </span>
                      </div>
                    </div>
                    {/* Score bar */}
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className={cn('h-full rounded-full',
                          f.performanceScore >= 70 ? 'bg-green-500' : f.performanceScore >= 50 ? 'bg-amber-500' : 'bg-red-500'
                        )}
                        style={{ width: `${f.performanceScore}%` }}
                      />
                    </div>
                    {/* Narrative */}
                    {f.narrative && (
                      <p className="text-xs text-muted-foreground leading-relaxed">{f.narrative}</p>
                    )}
                    {/* Strengths + Risks tags */}
                    <div className="flex flex-wrap gap-3">
                      {f.keyStrengths && f.keyStrengths.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {f.keyStrengths.map((s, i) => (
                            <span key={i} className="text-[0.6rem] px-1.5 py-0.5 rounded bg-green-500/10 text-green-400 border border-green-500/20">
                              {s}
                            </span>
                          ))}
                        </div>
                      )}
                      {f.keyRisks && f.keyRisks.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {f.keyRisks.map((r, i) => (
                            <span key={i} className="text-[0.6rem] px-1.5 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20">
                              {r}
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

          {/* Strengths & Risks */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-green-400">Strengths</h4>
              <div className="flex flex-wrap gap-2">
                {(ranking.assessment?.strengths ?? []).map((s, i) => (
                  <Badge key={i} className="bg-green-500/10 text-green-400 border border-green-500/30 text-xs">{s}</Badge>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-red-400">Assessed Risks</h4>
              <div className="flex flex-wrap gap-2">
                {(ranking.assessment?.risks ?? []).map((r, i) => (
                  <Badge key={i} className="bg-red-500/10 text-red-400 border border-red-500/30 text-xs">{r}</Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Interview Pack */}
          {role && <InterviewPanel ranking={ranking} role={role} scenarios={scenarios} />}
        </div>
      )}
    </div>
  );
}
