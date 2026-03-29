import { useState, useCallback, useEffect, useRef } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { InputWizard } from '@/components/input/InputWizard';
import { DashboardTabs } from '@/components/dashboard/DashboardTabs';
import { PipelineStatusView } from '@/components/dashboard/PipelineStatus';
import { defaultScenarios } from '@/lib/scenarios';
import { runPipeline } from '@/agents/pipeline';
import { saveSession, loadSession, getSessionMeta } from '@/lib/session';
import {
  syntheticRole,
  syntheticCandidates,
  syntheticTeam,
  syntheticRankings,
  syntheticBrief,
} from '@/data/synthetic';
import type {
  Role,
  Candidate,
  TeamMember,
  ScenarioConfig,
  CandidateRanking,
  DecisionBrief,
  PipelineStatus,
  AuditEntry,
  CustomScenarioResult,
} from '@/types';
import type { PrecisionMetrics, BenchmarkProfile } from '@/types/precision';

type AppView = 'input' | 'processing' | 'dashboard';

const initialPipelineStatus: PipelineStatus = { stage: 'idle', agents: {} };

function recalculateRankings(
  rankings: CandidateRanking[],
  scenarios: ScenarioConfig[]
): CandidateRanking[] {
  const totalWeight = scenarios.reduce((sum, s) => sum + s.weight, 0) || 1;
  return rankings.map((r) => {
    const scenarioScore = r.scenarioAssessment.forecasts.reduce((sum, f) => {
      const scenario = scenarios.find((s) => s.id === f.scenarioId);
      const weight = scenario ? scenario.weight / totalWeight : 0.25;
      return sum + f.performanceScore * weight;
    }, 0);
    const overallScore =
      r.fitScore * 0.3 + r.leadershipScore * 0.2 + scenarioScore * 0.3 + r.teamFitScore * 0.2;
    return { ...r, scenarioScore, overallScore };
  });
}

function makeAudit(
  type: AuditEntry['type'],
  action: string,
  detail: string
): AuditEntry {
  return { timestamp: new Date().toISOString(), type, action, detail };
}

function App() {
  const [currentView, setCurrentView] = useState<AppView>('input');
  const [wizardStep, setWizardStep] = useState(1);

  const [role, setRole] = useState<Role | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [scenarios, setScenarios] = useState<ScenarioConfig[]>(defaultScenarios);
  const [rankings, setRankings] = useState<CandidateRanking[]>([]);
  const [brief, setBrief] = useState<DecisionBrief | null>(null);
  const [pipelineStatus, setPipelineStatus] = useState<PipelineStatus>(initialPipelineStatus);

  const [benchmark, setBenchmark] = useState<BenchmarkProfile | null>(null);

  // Non-AI product features
  const [shortlistedIds, setShortlistedIds] = useState<string[]>([]);
  const [scoreDeltaMap, setScoreDeltaMap] = useState<Record<string, number>>({});
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);

  const [customScenarioResult, setCustomScenarioResult] = useState<CustomScenarioResult | null>(null);
  const [customScenarioLoading, setCustomScenarioLoading] = useState(false);

  // Dark mode
  const [dark, setDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('theme') === 'dark';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  const handleToggleTheme = useCallback(() => setDark((d) => !d), []);

  // ── Audit log helper ────────────────────────────────────────────────────
  const addAudit = useCallback((entry: AuditEntry) => {
    setAuditLog((prev) => [entry, ...prev].slice(0, 100));
  }, []);

  // ── Session persistence ─────────────────────────────────────────────────
  const sessionSaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Debounced save — don't spam localStorage on every keystroke
    if (sessionSaveRef.current) clearTimeout(sessionSaveRef.current);
    sessionSaveRef.current = setTimeout(() => {
      if (currentView === 'dashboard' && rankings.length > 0) {
        saveSession({ currentView, role, candidates, team, scenarios, rankings, brief, shortlistedIds });
      }
    }, 1500);
    return () => {
      if (sessionSaveRef.current) clearTimeout(sessionSaveRef.current);
    };
  }, [currentView, role, candidates, team, scenarios, rankings, brief, shortlistedIds]);

  const handleResumeSession = useCallback(() => {
    const session = loadSession();
    if (!session) return;
    setRole(session.role);
    setCandidates(session.candidates);
    setTeam(session.team);
    setScenarios(session.scenarios);
    setRankings(session.rankings);
    setBrief(session.brief);
    setShortlistedIds(session.shortlistedIds ?? []);
    setCurrentView(session.currentView ?? 'dashboard');
    addAudit(makeAudit('session', 'Session Resumed', `Restored ${session.candidates.length} candidates`));
  }, [addAudit]);

  // ── Shortlist ───────────────────────────────────────────────────────────
  const handleShortlistToggle = useCallback((id: string) => {
    setShortlistedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      const candidate = rankings.find((r) => r.candidateId === id);
      addAudit(
        makeAudit(
          'shortlist',
          prev.includes(id) ? 'Removed from Shortlist' : 'Added to Shortlist',
          candidate?.candidateName ?? id
        )
      );
      return next;
    });
  }, [rankings, addAudit]);

  // ── Candidates ──────────────────────────────────────────────────────────
  const handleCandidateAdd = useCallback((c: Candidate) => {
    setCandidates((prev) => [...prev, c]);
    addAudit(makeAudit('candidate', 'Candidate Added', `${c.name} (${c.source})`));
  }, [addAudit]);

  const handleCandidateRemove = useCallback((id: string) => {
    setCandidates((prev) => {
      const c = prev.find((x) => x.id === id);
      addAudit(makeAudit('candidate', 'Candidate Removed', c?.name ?? id));
      return prev.filter((x) => x.id !== id);
    });
  }, [addAudit]);

  const handleTeamAdd = useCallback((t: TeamMember) => {
    setTeam((prev) => [...prev, t]);
  }, []);

  const handleTeamRemove = useCallback((id: string) => {
    setTeam((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const handleGenerateSynthetic = useCallback(() => {
    setCandidates(syntheticCandidates);
    addAudit(makeAudit('candidate', 'Synthetic Candidates Loaded', `${syntheticCandidates.length} candidates`));
  }, [addAudit]);

  // ── Scenario weights with delta tracking ────────────────────────────────
  const handleScenariosChange = useCallback(
    (newScenarios: ScenarioConfig[]) => {
      setScenarios(newScenarios);
      if (rankings.length > 0) {
        const prevScores = Object.fromEntries(rankings.map((r) => [r.candidateId, r.overallScore]));
        const newRankings = recalculateRankings(rankings, newScenarios);
        const deltas: Record<string, number> = {};
        newRankings.forEach((r) => {
          deltas[r.candidateId] = parseFloat(
            (r.overallScore - (prevScores[r.candidateId] ?? r.overallScore)).toFixed(1)
          );
        });
        setScoreDeltaMap(deltas);
        setRankings(newRankings);
        addAudit(makeAudit('scenario', 'Scenario Weights Adjusted', newScenarios.map((s) => `${s.name}: ${s.weight}%`).join(', ')));
      }
    },
    [rankings, addAudit]
  );

  // ── Pipeline ────────────────────────────────────────────────────────────
  const handleRunAnalysis = useCallback(async () => {
    if (!role || candidates.length < 2) return;
    setCurrentView('processing');
    setPipelineStatus({ stage: 'idle', agents: {} });
    addAudit(makeAudit('analysis', 'Analysis Started', `${candidates.length} candidates, role: ${role.title}`));
    try {
      const result = await runPipeline(role, candidates, team, scenarios, (status) => {
        setPipelineStatus({ ...status });
      });
      setRankings(result.rankings);
      setBrief(result.brief);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((result as any).benchmark) setBenchmark((result as any).benchmark);
      setScoreDeltaMap({});
      setCurrentView('dashboard');
      addAudit(makeAudit('analysis', 'Analysis Complete', `#1: ${result.rankings[0]?.candidateName ?? '—'} (${Math.round(result.rankings[0]?.overallScore ?? 0)}/100)`));
    } catch (error) {
      console.error('Pipeline failed:', error);
      setPipelineStatus((prev) => ({ ...prev, stage: 'error' }));
      addAudit(makeAudit('analysis', 'Analysis Failed', String(error)));
    }
  }, [role, candidates, team, scenarios, addAudit]);

  // ── Demo data ───────────────────────────────────────────────────────────
  const handleLoadDemo = useCallback(() => {
    setRole(syntheticRole);
    setCandidates(syntheticCandidates);
    setTeam(syntheticTeam);
    setRankings(syntheticRankings);
    setBrief(syntheticBrief);
    setScoreDeltaMap({});
    setCurrentView('dashboard');
    addAudit(makeAudit('session', 'Demo Data Loaded', `${syntheticCandidates.length} synthetic candidates`));
  }, [addAudit]);

  // ── Reset ───────────────────────────────────────────────────────────────
  const handleBackToInput = useCallback(() => {
    setCurrentView('input');
    setWizardStep(1);
    setRankings([]);
    setBrief(null);
    setBenchmark(null);
    setShortlistedIds([]);
    setScoreDeltaMap({});
    setPipelineStatus(initialPipelineStatus);
    setCustomScenarioResult(null);
    setCustomScenarioLoading(false);
    addAudit(makeAudit('session', 'New Analysis Started', ''));
  }, [addAudit]);

  const sessionMeta = getSessionMeta();

  return (
    <AppShell
      currentView={currentView}
      wizardStep={wizardStep}
      role={role}
      scenarios={scenarios}
      dark={dark}
      shortlistCount={shortlistedIds.length}
      sessionMeta={sessionMeta}
      onLoadDemo={handleLoadDemo}
      onNewAnalysis={handleBackToInput}
      onScenariosChange={handleScenariosChange}
      onToggleTheme={handleToggleTheme}
      onResumeSession={handleResumeSession}
    >
      {currentView === 'input' && (
        <InputWizard
          step={wizardStep}
          onStepChange={setWizardStep}
          role={role}
          candidates={candidates}
          team={team}
          onRoleSubmit={(r) => {
            setRole(r);
            addAudit(makeAudit('analysis', 'Role Defined', r.title));
          }}
          onCandidateAdd={handleCandidateAdd}
          onCandidateRemove={handleCandidateRemove}
          onGenerateSynthetic={handleGenerateSynthetic}
          onTeamAdd={handleTeamAdd}
          onTeamRemove={handleTeamRemove}
          onRunAnalysis={handleRunAnalysis}
        />
      )}

      {currentView === 'processing' && (
        <PipelineStatusView status={pipelineStatus} />
      )}

      {currentView === 'dashboard' && (
        <DashboardTabs
          rankings={rankings}
          scenarios={scenarios}
          brief={brief}
          team={team}
          role={role}
          shortlistedIds={shortlistedIds}
          scoreDeltaMap={scoreDeltaMap}
          auditLog={auditLog}
          precisionMap={Object.fromEntries(
            rankings
              .filter((r) => r.precisionMetrics)
              .map((r) => [r.candidateId, r.precisionMetrics as PrecisionMetrics])
          )}
          benchmark={benchmark}
          customScenarioResult={customScenarioResult}
          customScenarioLoading={customScenarioLoading}
          onShortlistToggle={handleShortlistToggle}
          onAuditExport={() => addAudit(makeAudit('export', 'Rankings Exported', 'CSV download'))}
          onScenariosChange={handleScenariosChange}
          onCustomScenarioResult={setCustomScenarioResult}
          onCustomScenarioLoading={setCustomScenarioLoading}
        />
      )}
    </AppShell>
  );
}

export default App;
