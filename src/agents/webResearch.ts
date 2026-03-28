import { searchCandidate } from '../lib/tavily';
import { runProfileIngestion } from './profileIngestion';
import type { Candidate } from '../types';

export async function runWebResearch(
  name: string,
  company: string
): Promise<Candidate> {
  try {
    const searchResults = await searchCandidate(name, company);

    if (!searchResults || searchResults === 'No public information found.') {
      return {
        id: crypto.randomUUID(),
        name,
        currentTitle: 'Unknown',
        currentCompany: company,
        yearsExperience: 0,
        education: 'Unknown',
        skills: [],
        leadershipIndicators: [],
        industryExposure: [],
        achievements: [],
        bio: `No public information found for ${name} at ${company}.`,
        source: 'web-research',
      };
    }

    const contextText = `Candidate: ${name}\nCompany: ${company}\n\nWeb research results:\n${searchResults}`;
    return await runProfileIngestion(contextText, 'web-research');
  } catch (error) {
    console.error('[WebResearch] Failed:', error);
    return {
      id: crypto.randomUUID(),
      name,
      currentTitle: 'Unknown',
      currentCompany: company,
      yearsExperience: 0,
      education: 'Unknown',
      skills: [],
      leadershipIndicators: [],
      industryExposure: [],
      achievements: [],
      bio: `Web research failed for ${name} at ${company}.`,
      source: 'web-research',
    };
  }
}
