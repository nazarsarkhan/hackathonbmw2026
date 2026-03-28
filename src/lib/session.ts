import type { Role, Candidate, TeamMember, ScenarioConfig, CandidateRanking, DecisionBrief } from '@/types';

const SESSION_KEY = 'bmw_cockpit_v1';

export interface SessionData {
  savedAt: string;
  currentView: 'input' | 'processing' | 'dashboard';
  role: Role | null;
  candidates: Candidate[];
  team: TeamMember[];
  scenarios: ScenarioConfig[];
  rankings: CandidateRanking[];
  brief: DecisionBrief | null;
  shortlistedIds: string[];
}

const MAX_SESSION_BYTES = 4 * 1024 * 1024; // 4 MB guard (localStorage limit ~5-10 MB)

export function saveSession(data: Omit<SessionData, 'savedAt'>): void {
  try {
    const payload: SessionData = { ...data, savedAt: new Date().toISOString() };
    const serialized = JSON.stringify(payload);
    if (serialized.length > MAX_SESSION_BYTES) return; // silently skip oversized sessions
    localStorage.setItem(SESSION_KEY, serialized);
  } catch {
    // quota exceeded or private browsing — silent fail
  }
}

export function loadSession(): SessionData | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SessionData;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function getSessionMeta(): { savedAt: string; candidateCount: number } | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as SessionData;
    return { savedAt: data.savedAt, candidateCount: data.candidates.length };
  } catch {
    return null;
  }
}
