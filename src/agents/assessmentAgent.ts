import { callAgentMultiPass } from '../lib/multipass';
import { formatCandidateContext } from './base';
import type { Candidate, AdaptiveJD, IndividualAssessment } from '../types';
import type { AssessmentVariance } from '../types/precision';

const SYSTEM_PROMPT = `You are a talent assessment specialist. Score this candidate against the adaptive job description across multiple dimensions.

You MUST return a JSON object with EXACTLY this structure:
{
  "candidateId": "string — the candidate's ID (provided in the prompt)",
  "overallFit": number — overall fit score from 0 to 100,
  "dimensions": [
    {
      "dimension": "string — name of the dimension being scored",
      "score": number — score from 0 to 100,
      "evidence": "string — specific evidence from the candidate's profile supporting this score",
      "confidence": number — confidence level from 0 to 1 (e.g. 0.8 means 80% confident)
    }
  ],
  "strengths": ["string array — top 3-5 strengths of this candidate for this role"],
  "risks": ["string array — top 3-5 risks or concerns about this candidate for this role"]
}

Rules:
- Score each criterion from the job description as a separate dimension.
- Base scores on concrete evidence from the candidate's profile — not assumptions.
- Lower confidence when evidence is thin or indirect.
- overallFit should be a weighted average of dimension scores using the JD criterion weights.
- Be balanced: identify both strengths and genuine risks.
- Always return valid JSON. No markdown, no code fences.`;

export async function runAssessment(
  candidate: Candidate,
  jd: AdaptiveJD
): Promise<{ assessment: IndividualAssessment; variance: AssessmentVariance | null }> {
  const criteriaDescription = jd.weightedCriteria
    .map((c) => `- ${c.criterion} (weight: ${c.weight}): ${c.description}`)
    .join('\n');

  const userPrompt = `Assess this candidate against the job description.

Candidate ID: ${candidate.id}

Candidate Profile:
${formatCandidateContext(candidate)}

Job Description: ${jd.roleTitle}
Weighted Criteria:
${criteriaDescription}

Must-Haves: ${jd.mustHaves.join(', ')}
Nice-to-Haves: ${jd.niceToHaves.join(', ')}

Score the candidate on each criterion and provide an overall assessment.`;

  const fallback: IndividualAssessment = {
    candidateId: candidate.id,
    overallFit: 50,
    dimensions: jd.weightedCriteria.map((c) => ({
      dimension: c.criterion,
      score: 50,
      evidence: 'Insufficient data for assessment.',
      confidence: 0.3,
    })),
    strengths: ['Unable to assess — insufficient data'],
    risks: ['Unable to assess — insufficient data'],
  };

  const { merged, variance } = await callAgentMultiPass<IndividualAssessment>(
    SYSTEM_PROMPT,
    userPrompt,
    'AssessmentAgent',
    fallback
  );

  return { assessment: { ...merged, candidateId: candidate.id }, variance };
}
