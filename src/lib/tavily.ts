export async function searchCandidate(
  name: string,
  company: string
): Promise<string> {
  try {
    const apiKey = import.meta.env.VITE_TAVILY_API_KEY;

    const response = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: apiKey,
        query: `${name} ${company} leadership executive biography`,
        search_depth: 'basic',
        include_answer: false,
        max_results: 5,
      }),
    });

    if (!response.ok) {
      throw new Error(`Tavily API returned ${response.status}`);
    }

    const data = await response.json();

    const snippets: string[] = (data.results ?? []).map(
      (r: { content?: string }) => r.content ?? ''
    );

    const concatenated = snippets.join('\n\n');
    return concatenated.slice(0, 3000);
  } catch (error) {
    console.error('[Tavily] Search failed:', error);
    return 'No public information found.';
  }
}
