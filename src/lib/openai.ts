import { AzureOpenAI } from 'openai';

export function createOpenAIClient(): AzureOpenAI {
  return new AzureOpenAI({
    apiKey: import.meta.env.VITE_AZURE_OPENAI_API_KEY,
    endpoint: import.meta.env.VITE_AZURE_OPENAI_ENDPOINT,
    apiVersion: import.meta.env.VITE_AZURE_OPENAI_API_VERSION || '2024-10-01-preview',
    deployment: import.meta.env.VITE_AZURE_OPENAI_DEPLOYMENT || 'gpt-4o-mini',
    dangerouslyAllowBrowser: true,
  });
}

export async function callAgent(
  systemPrompt: string,
  userPrompt: string,
  agentName: string,
  temperature = 0.7
): Promise<string> {
  try {
    const client = createOpenAIClient();
    const response = await client.chat.completions.create({
      model: import.meta.env.VITE_AZURE_OPENAI_DEPLOYMENT || 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      temperature,
      max_tokens: 4000,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    });

    return response.choices[0]?.message?.content ?? '{"error": "No response from model"}';
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[${agentName}] Azure OpenAI call failed:`, message);
    return JSON.stringify({ error: `${agentName} failed: ${message}` });
  }
}

/** Streaming variant — calls onChunk for each token delta, returns accumulated string. */
export async function callAgentStream(
  systemPrompt: string,
  userPrompt: string,
  agentName: string,
  onChunk: (delta: string, accumulated: string) => void
): Promise<string> {
  try {
    const client = createOpenAIClient();
    const stream = await client.chat.completions.create({
      model: import.meta.env.VITE_AZURE_OPENAI_DEPLOYMENT || 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      temperature: 0.7,
      max_tokens: 4000,
      stream: true,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    });

    let accumulated = '';
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content ?? '';
      if (delta) {
        accumulated += delta;
        onChunk(delta, accumulated);
      }
    }
    return accumulated || '{"error": "No response from model"}';
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[${agentName}] Streaming failed:`, message);
    return JSON.stringify({ error: `${agentName} failed: ${message}` });
  }
}
