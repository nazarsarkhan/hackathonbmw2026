export interface Candidate {
  id: string;
  name: string;
  currentTitle: string;
  currentCompany: string;
  yearsExperience: number;
  education: string;
  skills: string[];
  leadershipIndicators: string[];
  industryExposure: string[];
  achievements: string[];
  bio: string;
  source: 'form' | 'paste' | 'pdf' | 'web-research' | 'synthetic';
  isInternal?: boolean;
}

export interface Role {
  title: string;
  businessUnit: string;
  strategicContext: string;
  currentChallenges: string;
  keyRequirements: string[];
}

export interface ScenarioConfig {
  id: string;
  name: string;
  description: string;
  weight: number; // 0-100, user adjustable
}

export interface TeamMember {
  id: string;
  name: string;
  title: string;
  archetype: LeadershipArchetype;
  strengths: string[];
  tenure: number;
}

export type LeadershipArchetype = 'Visionary' | 'Operator' | 'Diplomat' | 'Disruptor' | 'Stabilizer';

export interface AdaptiveJD {
  roleTitle: string;
  weightedCriteria: {
    criterion: string;
    weight: number;
    description: string;
  }[];
  scenarioEmphasis: Record<string, number>;
  mustHaves: string[];
  niceToHaves: string[];
}

export interface DimensionScore {
  dimension: string;
  score: number; // 0-100
  evidence: string;
  confidence: number; // 0-1
}

export interface IndividualAssessment {
  candidateId: string;
  overallFit: number;
  dimensions: DimensionScore[];
  strengths: string[];
  risks: string[];
}

export interface LeadershipProfile {
  candidateId: string;
  primaryArchetype: LeadershipArchetype;
  secondaryArchetype: LeadershipArchetype;
  archetypeScores: Record<LeadershipArchetype, number>;
  evidence: string[];
  leadershipStyle: string;
}

export interface ScenarioForecast {
  scenarioId: string;
  scenarioName: string;
  performanceScore: number; // 0-100
  confidence: number; // 0-1
  narrative: string;
  keyStrengths: string[];
  keyRisks: string[];
}

export interface ScenarioAssessment {
  candidateId: string;
  forecasts: ScenarioForecast[];
  overallResilience: number;
}

export interface TeamDynamicsResult {
  candidateId: string;
  teamFitScore: number;
  complementaryStrengths: string[];
  blindSpots: string[];
  frictionRisks: string[];
  synergyOpportunities: string[];
  archetypeBalance: Record<LeadershipArchetype, number>;
}

export interface CandidateRanking {
  candidateId: string;
  candidateName: string;
  overallScore: number;
  fitScore: number;
  leadershipScore: number;
  scenarioScore: number;
  teamFitScore: number;
  assessment: IndividualAssessment;
  leadershipProfile: LeadershipProfile;
  scenarioAssessment: ScenarioAssessment;
  teamDynamics: TeamDynamicsResult;
  candidateSource?: Candidate['source'];
  isInternal?: boolean;
  precisionMetrics?: import('./precision').PrecisionMetrics;
}

export interface DecisionBrief {
  executiveSummary: string;
  roleContext: string;
  candidateComparisons: {
    candidateId: string;
    candidateName: string;
    summary: string;
    pros: string[];
    cons: string[];
  }[];
  riskAnalysis: string;
  recommendation: string;
  shortlist: {
    candidateId: string;
    candidateName: string;
    rationale: string;
  }[];
}

export interface PipelineStatus {
  stage: 'idle' | 'understanding' | 'analysis' | 'synthesis' | 'complete' | 'error';
  agents: Record<string, AgentStatus>;
}

export interface AgentStatus {
  name: string;
  status: 'pending' | 'running' | 'complete' | 'error';
  progress: number; // 0-100
  message?: string;
  streamingText?: string; // live token stream during streaming agents
}

export interface InterviewQuestion {
  type: 'technical' | 'behavioral' | 'scenario' | 'team-fit';
  question: string;
  rationale: string;
  followUp?: string;
}

export interface AuditEntry {
  timestamp: string;
  type: 'analysis' | 'candidate' | 'scenario' | 'shortlist' | 'session' | 'export';
  action: string;
  detail: string;
}

export interface AppState {
  role: Role | null;
  candidates: Candidate[];
  team: TeamMember[];
  scenarios: ScenarioConfig[];
  rankings: CandidateRanking[];
  brief: DecisionBrief | null;
  pipelineStatus: PipelineStatus;
}

// ── New feature types ────────────────────────────────────────────────────────

export interface CustomScenarioCandidateResult {
  candidateId: string;
  candidateName: string;
  performanceScore: number;
  narrative: string;
  keyStrengths: string[];
  keyRisks: string[];
}

export interface CustomScenarioResult {
  scenarioName: string;
  scenarioSummary: string;
  results: CustomScenarioCandidateResult[];
}

export interface InternalVsExternalPerCandidateNote {
  candidateId: string;
  candidateName: string;
  isInternal: boolean;
  sourcingNote: string;
}

export interface InternalVsExternalResult {
  recommendation: 'internal-first' | 'external-first' | 'balanced' | 'insufficient-internal-pipeline';
  confidence: number;
  summary: string;
  internalAdvantages: string[];
  externalAdvantages: string[];
  keyRisk: string;
  speedEstimate: { internal: string; external: string };
  costEstimate: { internal: string; external: string };
  pipelineGrade: 'strong' | 'adequate' | 'thin' | 'none';
  pipelineNote: string;
  perCandidateNotes: InternalVsExternalPerCandidateNote[];
}

export type {
  ExtractedFact,
  FactExtractionResult,
  ContradictionFlag,
  ContradictionResult,
  DataCompletenessResult,
  CalibratedScore,
  AssessmentVariance,
  PrecisionMetrics,
  SensitivityScenario,
  BenchmarkProfile,
} from './precision';
