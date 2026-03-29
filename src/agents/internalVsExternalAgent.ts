import { callAgent } from '@/lib/openai';
import type { CandidateRanking, Candidate, Role, InternalVsExternalResult } from '@/types';

const SYSTEM_PROMPT = `You are a strategic talent sourcing advisor for BMW Group. Analyze the mix of internal and external candidates being evaluated for this role and provide a data-driven sourcing recommendation.

Consider:
- Speed: Internal hires typically close in 2-4 weeks vs 8-16 weeks for external
- Cost: External search fees are typically 15-25% of first-year salary + onboarding costs
- Risk: Internal = known track record, cultural fit; External = execution uncertainty, fresh perspective
- Pipeline health: Are internal candidates competitive in score vs external?
- Cultural continuity vs. fresh thinking trade-off

Return valid JSON:
{
  "recommendation": "internal-first" | "external-first" | "balanced" | "insufficient-internal-pipeline",
  "confidence": number (0-1),
  "summary": "string — 2 sentence executive summary of recommendation",
  "internalAdvantages": ["string"],
  "externalAdvantages": ["string"],
  "keyRisk": "string — single biggest risk of the recommended path",
  "speedEstimate": { "internal": "string e.g. 2-4 weeks", "external": "string e.g. 10-14 weeks" },
  "costEstimate": { "internal": "string e.g. €15-30K (onboarding only)", "external": "string e.g. €45-80K (search + onboarding)" },
  "pipelineGrade": "strong" | "adequate" | "thin" | "none",
  "pipelineNote": "string — assessment of internal talent pipeline quality",
  "perCandidateNotes": [
    {
      "candidateId": "string",
      "candidateName": "string",
      "isInternal": boolean,
      "sourcingNote": "string — one sentence on why this specific candidate's source matters"
    }
  ]
}`;

function buildUserPrompt(
  rankings: CandidateRanking[],
  candidates: Candidate[],
  role: Role | null
): string {
  const candidateMap = new Map(candidates.map((c) => [c.id, c]));

  const internalRankings = rankings.filter((r) => r.isInternal === true);
  const externalRankings = rankings.filter((r) => r.isInternal !== true);

  const avgScore = (rs: CandidateRanking[]) =>
    rs.length === 0
      ? 0
      : Math.round(rs.reduce((s, r) => s + r.overallScore, 0) / rs.length);

  const lines: string[] = [
    `Role: ${role?.title ?? 'Unknown'} — ${role?.businessUnit ?? ''}`,
    `Strategic context: ${role?.strategicContext ?? 'Not provided'}`,
    '',
    `Total candidates: ${rankings.length} (${internalRankings.length} internal, ${externalRankings.length} external)`,
    `Average score — Internal: ${avgScore(internalRankings)}/100 | External: ${avgScore(externalRankings)}/100`,
    '',
    'Candidates:',
  ];

  for (const r of rankings) {
    const c = candidateMap.get(r.candidateId);
    const sourceLabel = r.isInternal ? '[INTERNAL]' : '[EXTERNAL]';
    lines.push(
      `  ${sourceLabel} ${r.candidateName} — Overall: ${Math.round(r.overallScore)}, Fit: ${Math.round(r.fitScore)}, Leadership: ${Math.round(r.leadershipScore)}` +
        (c ? `, Title: ${c.currentTitle} at ${c.currentCompany}` : '')
    );
  }

  return lines.join('\n');
}

function fallbackResult(): InternalVsExternalResult {
  return {
    recommendation: 'balanced',
    confidence: 0.5,
    summary:
      'Unable to generate a sourcing recommendation at this time. A balanced approach considering both internal and external candidates is advised.',
    internalAdvantages: [
      'Faster time-to-start (2-4 weeks)',
      'Known cultural fit and track record',
      'Lower total cost of hire',
    ],
    externalAdvantages: [
      'Fresh perspective and new ideas',
      'Broader market skills and networks',
      'Avoids internal politics',
    ],
    keyRisk: 'Insufficient data to determine the primary risk for this candidate mix.',
    speedEstimate: { internal: '2-4 weeks', external: '8-16 weeks' },
    costEstimate: { internal: '€15-30K (onboarding only)', external: '€50-90K (search + onboarding)' },
    pipelineGrade: 'adequate',
    pipelineNote: 'Pipeline assessment unavailable — please review candidate scores manually.',
    perCandidateNotes: [],
  };
}

export async function runInternalVsExternal(
  rankings: CandidateRanking[],
  candidates: Candidate[],
  role: Role | null
): Promise<InternalVsExternalResult> {
  const userPrompt = buildUserPrompt(rankings, candidates, role);

  try {
    const raw = await callAgent(SYSTEM_PROMPT, userPrompt, 'internalVsExternalAgent', 0.5);
    const parsed = JSON.parse(raw) as Partial<InternalVsExternalResult>;

    if (!parsed.recommendation) {
      return fallbackResult();
    }

    return {
      recommendation: parsed.recommendation ?? 'balanced',
      confidence: parsed.confidence ?? 0.5,
      summary: parsed.summary ?? '',
      internalAdvantages: parsed.internalAdvantages ?? [],
      externalAdvantages: parsed.externalAdvantages ?? [],
      keyRisk: parsed.keyRisk ?? '',
      speedEstimate: parsed.speedEstimate ?? { internal: '2-4 weeks', external: '8-16 weeks' },
      costEstimate: parsed.costEstimate ?? { internal: '€15-30K', external: '€50-90K' },
      pipelineGrade: parsed.pipelineGrade ?? 'adequate',
      pipelineNote: parsed.pipelineNote ?? '',
      perCandidateNotes: parsed.perCandidateNotes ?? [],
    };
  } catch {
    return fallbackResult();
  }
}
