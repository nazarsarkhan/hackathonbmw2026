import { createOpenAIClient } from './openai';
import { parseAgentResponse } from '@/agents/base';
import type { AssessmentVariance } from '@/types/precision';

const TEMPERATURES = [0.3, 0.9]; // two passes: conservative + creative

export async function callAgentMultiPass<T>(
  systemPrompt: string,
  userPrompt: string,
  _agentName: string,
  fallback: T
): Promise<{ merged: T; variance: AssessmentVariance | null }> {
  try {
    const client = createOpenAIClient();
    const model = import.meta.env.VITE_AZURE_OPENAI_DEPLOYMENT || 'gpt-4o-mini';

    const responses = await Promise.all(
      TEMPERATURES.map((temperature) =>
        client.chat.completions.create({
          model,
          response_format: { type: 'json_object' },
          temperature,
          max_tokens: 4000,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }).then((r) => r.choices[0]?.message?.content ?? '')
        .catch(() => '')
      )
    );

    const parsed = responses
      .filter(Boolean)
      .map((r) => parseAgentResponse<T>(r, fallback));

    if (parsed.length === 0) return { merged: fallback, variance: null };
    if (parsed.length === 1) return { merged: parsed[0], variance: null };

    // Extract overallFit / overallScore numeric values for variance calculation
    const scores = parsed
      .map((p) => {
        const obj = p as Record<string, unknown>;
        return typeof obj.overallFit === 'number'
          ? obj.overallFit
          : typeof obj.overallScore === 'number'
          ? obj.overallScore
          : null;
      })
      .filter((s): s is number => s !== null);

    const variance = computeVariance(scores);

    // Merge: deep-average all numeric fields
    const merged = deepAverageObjects(parsed) as T;
    return { merged, variance };
  } catch {
    return { merged: fallback, variance: null };
  }
}

function computeVariance(scores: number[]): AssessmentVariance | null {
  if (scores.length < 2) return null;
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  const stdDev = Math.sqrt(scores.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / scores.length);
  const reliability: AssessmentVariance['reliability'] =
    stdDev < 5 ? 'high' : stdDev < 12 ? 'medium' : 'low';
  return {
    mean: parseFloat(mean.toFixed(1)),
    stdDev: parseFloat(stdDev.toFixed(1)),
    min: Math.min(...scores),
    max: Math.max(...scores),
    reliability,
  };
}

function deepAverageObjects<T>(objects: T[]): T {
  if (objects.length === 0) return {} as T;
  if (objects.length === 1) return objects[0];

  const result: Record<string, unknown> = {};
  const allKeys = new Set(objects.flatMap((o) => Object.keys(o as Record<string, unknown>)));

  for (const key of allKeys) {
    const values = objects.map((o) => (o as Record<string, unknown>)[key]);

    if (values.every((v) => typeof v === 'number')) {
      result[key] = parseFloat(
        ((values.reduce((a, b) => (a as number) + (b as number), 0) as number) / values.length).toFixed(1)
      );
    } else if (values.every((v) => Array.isArray(v))) {
      // For arrays (strengths, risks, etc.) take the longest / first pass
      result[key] = values.reduce((a, b) =>
        (a as unknown[]).length >= (b as unknown[]).length ? a : b
      );
    } else if (values.every((v) => v !== null && typeof v === 'object' && !Array.isArray(v))) {
      result[key] = deepAverageObjects(values as Record<string, unknown>[]);
    } else {
      result[key] = values[0]; // strings: take first pass
    }
  }

  return result as T;
}
