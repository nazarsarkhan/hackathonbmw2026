import type {
  Role,
  Candidate,
  TeamMember,
  ScenarioConfig,
  CandidateRanking,
  DecisionBrief,
  PipelineStatus,
  AdaptiveJD,
  IndividualAssessment,
  LeadershipProfile,
  ScenarioAssessment,
  TeamDynamicsResult,
} from '../types';
import type { PrecisionMetrics } from '../types/precision';

import { runContextAgent } from './contextAgent';
import { runAssessment } from './assessmentAgent';
import { runLeadershipProfile } from './leadershipProfile';
import { runScenarioStressTest } from './scenarioAgent';
import { runTeamDynamics } from './teamDynamics';
import { runDecisionSynthesis } from './decisionSynthesis';
import { runFactExtraction } from './factExtractionAgent';
import { runContradictionCheck } from './contradictionAgent';
import { runBenchmarkGeneration } from './benchmarkAgent';
import { scoreDataCompleteness } from '../lib/dataCompleteness';
import { calibrateRanking } from '../lib/calibration';

function createInitialStatus(candidates: Candidate[]): PipelineStatus {
  const agents: PipelineStatus['agents'] = {
    contextAgent: { name: 'Context Agent', status: 'pending', progress: 0 },
  };

  for (const c of candidates) {
    agents[`assessment_${c.id}`] = { name: `Assessment: ${c.name}`, status: 'pending', progress: 0 };
    agents[`leadership_${c.id}`] = { name: `Leadership: ${c.name}`, status: 'pending', progress: 0 };
    agents[`scenario_${c.id}`] = { name: `Scenario: ${c.name}`, status: 'pending', progress: 0 };
    agents[`teamDynamics_${c.id}`] = { name: `Team Dynamics: ${c.name}`, status: 'pending', progress: 0 };
  }

  agents.decisionSynthesis = { name: 'Decision Synthesis', status: 'pending', progress: 0 };

  return { stage: 'idle', agents };
}

function updateAgent(
  status: PipelineStatus,
  agentKey: string,
  update: Partial<PipelineStatus['agents'][string]>,
  onStatusUpdate: (status: PipelineStatus) => void
): void {
  if (status.agents[agentKey]) {
    Object.assign(status.agents[agentKey], update);
  }
  onStatusUpdate({ ...status, agents: { ...status.agents } });
}

export async function runPipeline(
  role: Role,
  candidates: Candidate[],
  team: TeamMember[],
  scenarios: ScenarioConfig[],
  onStatusUpdate: (status: PipelineStatus) => void
): Promise<{ rankings: CandidateRanking[]; brief: DecisionBrief }> {
  const status = createInitialStatus(candidates);

  // ── Stage 1: Understanding ──────────────────────────────────────────
  status.stage = 'understanding';
  onStatusUpdate({ ...status });

  updateAgent(status, 'contextAgent', { status: 'running', progress: 0 }, onStatusUpdate);

  let jd: AdaptiveJD;
  try {
    jd = await runContextAgent(role, scenarios);
    updateAgent(status, 'contextAgent', { status: 'complete', progress: 100 }, onStatusUpdate);
  } catch (error) {
    updateAgent(status, 'contextAgent', { status: 'error', message: String(error) }, onStatusUpdate);
    throw error;
  }

  // ── Stage 2: Analysis ───────────────────────────────────────────────
  status.stage = 'analysis';
  onStatusUpdate({ ...status });

  const candidateResults = await Promise.all(
    candidates.map(async (candidate) => {
      // Pure math: data completeness (instant, no API)
      const dataCompleteness = scoreDataCompleteness(candidate);

      // Run all four analyses in parallel for each candidate
      const assessmentKey = `assessment_${candidate.id}`;
      const leadershipKey = `leadership_${candidate.id}`;
      const scenarioKey = `scenario_${candidate.id}`;
      const teamKey = `teamDynamics_${candidate.id}`;

      updateAgent(status, assessmentKey, { status: 'running', progress: 0 }, onStatusUpdate);
      updateAgent(status, leadershipKey, { status: 'running', progress: 0 }, onStatusUpdate);
      updateAgent(status, scenarioKey, { status: 'running', progress: 0 }, onStatusUpdate);
      updateAgent(status, teamKey, { status: 'running', progress: 0 }, onStatusUpdate);

      // Run fact extraction in parallel with main assessment agents
      const [assessmentResult, leadership, scenario, factExtraction] = await Promise.all([
        runAssessment(candidate, jd)
          .then((result) => {
            updateAgent(status, assessmentKey, { status: 'complete', progress: 100 }, onStatusUpdate);
            return result;
          })
          .catch((err) => {
            updateAgent(status, assessmentKey, { status: 'error', message: String(err) }, onStatusUpdate);
            return null;
          }),

        runLeadershipProfile(candidate)
          .then((result) => {
            updateAgent(status, leadershipKey, { status: 'complete', progress: 100 }, onStatusUpdate);
            return result;
          })
          .catch((err) => {
            updateAgent(status, leadershipKey, { status: 'error', message: String(err) }, onStatusUpdate);
            return null;
          }),

        runScenarioStressTest(candidate, scenarios)
          .then((result) => {
            updateAgent(status, scenarioKey, { status: 'complete', progress: 100 }, onStatusUpdate);
            return result;
          })
          .catch((err) => {
            updateAgent(status, scenarioKey, { status: 'error', message: String(err) }, onStatusUpdate);
            return null;
          }),

        runFactExtraction(candidate).catch(() => null),
      ]);

      const assessment = assessmentResult?.assessment ?? null;
      const variance = assessmentResult?.variance ?? null;

      // Team dynamics depends on leadership profile
      const leadershipForTeam: LeadershipProfile = leadership ?? {
        candidateId: candidate.id,
        primaryArchetype: 'Operator',
        secondaryArchetype: 'Stabilizer',
        archetypeScores: { Visionary: 40, Operator: 50, Diplomat: 40, Disruptor: 30, Stabilizer: 45 },
        evidence: ['Fallback profile — leadership analysis unavailable.'],
        leadershipStyle: 'Unknown',
      };

      let teamDynamics: TeamDynamicsResult | null = null;
      try {
        teamDynamics = await runTeamDynamics(candidate, team, leadershipForTeam);
        updateAgent(status, teamKey, { status: 'complete', progress: 100 }, onStatusUpdate);
      } catch (err) {
        updateAgent(status, teamKey, { status: 'error', message: String(err) }, onStatusUpdate);
      }

      return { candidate, assessment, leadership, scenario, teamDynamics, variance, dataCompleteness, factExtraction };
    })
  );

  // ── Stage 3: Synthesis ──────────────────────────────────────────────
  status.stage = 'synthesis';
  onStatusUpdate({ ...status });

  const rankings: CandidateRanking[] = candidateResults.map(
    ({ candidate, assessment, leadership, scenario, teamDynamics, variance, dataCompleteness, factExtraction }) => {
      const fitScore = assessment?.overallFit ?? 50;

      const leadershipScore = leadership
        ? Math.max(...Object.values(leadership.archetypeScores))
        : 50;

      const scenarioScore = scenario?.overallResilience ?? 50;
      const teamFitScore = teamDynamics?.teamFitScore ?? 50;

      const overallScore =
        fitScore * 0.3 +
        leadershipScore * 0.2 +
        scenarioScore * 0.3 +
        teamFitScore * 0.2;

      const fallbackAssessment: IndividualAssessment = {
        candidateId: candidate.id,
        overallFit: 50,
        dimensions: [],
        strengths: ['Unable to assess'],
        risks: ['Unable to assess'],
      };

      const fallbackLeadership: LeadershipProfile = {
        candidateId: candidate.id,
        primaryArchetype: 'Operator',
        secondaryArchetype: 'Stabilizer',
        archetypeScores: { Visionary: 40, Operator: 50, Diplomat: 40, Disruptor: 30, Stabilizer: 45 },
        evidence: ['Fallback — analysis unavailable.'],
        leadershipStyle: 'Unknown',
      };

      const fallbackScenario: ScenarioAssessment = {
        candidateId: candidate.id,
        forecasts: [],
        overallResilience: 50,
      };

      const fallbackTeam: TeamDynamicsResult = {
        candidateId: candidate.id,
        teamFitScore: 50,
        complementaryStrengths: [],
        blindSpots: [],
        frictionRisks: [],
        synergyOpportunities: [],
        archetypeBalance: { Visionary: 20, Operator: 20, Diplomat: 20, Disruptor: 20, Stabilizer: 20 },
      };

      const ranking: CandidateRanking = {
        candidateId: candidate.id,
        candidateName: candidate.name,
        overallScore,
        fitScore,
        leadershipScore,
        scenarioScore,
        teamFitScore,
        assessment: assessment ?? fallbackAssessment,
        leadershipProfile: leadership ?? fallbackLeadership,
        scenarioAssessment: scenario ?? fallbackScenario,
        teamDynamics: teamDynamics ?? fallbackTeam,
        candidateSource: candidate.source,
        isInternal: candidate.isInternal,
      };

      // Build precision metrics (pure math — no API)
      const calibration = calibrateRanking(ranking);
      const precisionMetrics: PrecisionMetrics = {
        dataCompleteness,
        factExtraction: factExtraction ?? undefined,
        calibration,
        assessmentVariance: variance ?? undefined,
      };

      return { ...ranking, precisionMetrics };
    }
  );

  // Sort by overall score descending
  rankings.sort((a, b) => b.overallScore - a.overallScore);

  // Run contradiction checks + benchmark generation in parallel
  const [contradictionResults, benchmark] = await Promise.all([
    Promise.allSettled(rankings.map((r) => runContradictionCheck(r))),
    runBenchmarkGeneration(role, scenarios).catch(() => null),
  ]);

  contradictionResults.forEach((result, i) => {
    if (result.status === 'fulfilled' && rankings[i].precisionMetrics) {
      rankings[i] = {
        ...rankings[i],
        precisionMetrics: {
          ...rankings[i].precisionMetrics!,
          contradictions: result.value,
        },
      };
    }
  });
  // Store benchmark on the first ranking for access in App (or pass separately)
  // We'll attach it as a special field via a workaround using a module-level variable
  // Actually the cleanest path: return it from runPipeline and let App handle it
  // For now, store on window for demo — but better: return from this function
  // We'll update the return type:

  // Run decision synthesis
  updateAgent(status, 'decisionSynthesis', { status: 'running', progress: 0 }, onStatusUpdate);

  let brief: DecisionBrief;
  try {
    brief = await runDecisionSynthesis(rankings, role, (_, accumulated) => {
      if (status.agents.decisionSynthesis) {
        status.agents.decisionSynthesis.streamingText = accumulated;
      }
      onStatusUpdate({ ...status, agents: { ...status.agents } });
    });
    updateAgent(status, 'decisionSynthesis', { status: 'complete', progress: 100 }, onStatusUpdate);
  } catch (error) {
    updateAgent(status, 'decisionSynthesis', { status: 'error', message: String(error) }, onStatusUpdate);
    throw error;
  }

  status.stage = 'complete';
  onStatusUpdate({ ...status });

  return { rankings, brief, benchmark } as { rankings: CandidateRanking[]; brief: DecisionBrief; benchmark: import('../types/precision').BenchmarkProfile | null };
}
