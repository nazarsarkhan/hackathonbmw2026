# BMW Decision Intelligence Cockpit

An AI-powered executive hiring decision support tool built for BMW Group. The cockpit evaluates leadership candidates across multiple dimensions using a multi-agent analysis pipeline, providing ranked assessments, team impact analysis, and executive decision briefs.

## Features

- **Role Definition** — Describe the executive position with strategic context, challenges, and key requirements
- **Candidate Ingestion** — Add candidates via structured form, pasted text (AI-parsed), web research, or synthetic data
- **Multi-Agent Analysis Pipeline** — Automated assessment across fit, leadership style, scenario resilience, and team dynamics
- **Interactive Rankings** — Adjustable scenario priority weights with real-time score recalculation
- **Team Impact Analysis** — Leadership archetype distribution and projected team balance visualization
- **Decision Brief** — AI-generated executive summary with candidate comparisons, risk analysis, and shortlist
- **Precision Metrics** — Data completeness scoring, LLM calibration, contradiction detection, and assessment variance per candidate
- **Audit Log** — Immutable timestamped log of every analysis action and weight change
- **Session Persistence** — Dashboard state auto-saved to localStorage and resumable across page reloads
- **Light / Dark Theme** — Toggle between light and dark UI modes

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19 + TypeScript |
| Build | Vite 8 |
| Styling | Tailwind CSS 4 + shadcn/ui |
| Charts | Recharts |
| AI | Azure OpenAI API |
| Search | Tavily API |

## Getting Started

### Prerequisites

- Node.js 18+
- Azure OpenAI deployment (or use demo mode with synthetic data)
- Tavily API key (optional, for web research)

### Installation

```bash
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and fill in:

```env
VITE_AZURE_OPENAI_ENDPOINT=https://<your-resource>.openai.azure.com/
VITE_AZURE_OPENAI_API_KEY=<your-api-key>
VITE_AZURE_OPENAI_DEPLOYMENT=<deployment-name>          # e.g. gpt-4o-mini
VITE_AZURE_OPENAI_API_VERSION=2024-10-01-preview        # default if omitted
VITE_TAVILY_API_KEY=<optional-tavily-key>
```

> All `VITE_` variables are bundled into client code via `import.meta.env` (Vite v8). Variables without the prefix are never exposed to the browser.

The app degrades gracefully: missing Tavily = no web research; failing agents = fallback to pre-computed synthetic profiles.

### Development

```bash
npm run dev       # Start dev server
npm run build     # Type-check + production build
npm run lint      # ESLint
npm run preview   # Preview production build
```

## Project Structure

```
src/
├── agents/
│   ├── pipeline.ts          # Orchestrator — 3 stages: understanding → analysis → synthesis
│   ├── contextAgent.ts      # Generates weighted AdaptiveJD from role + scenarios
│   ├── assessmentAgent.ts   # Role-fit scoring + assessment variance
│   ├── leadershipProfile.ts # Archetype classification (Visionary/Operator/Diplomat/Disruptor/Stabilizer)
│   ├── scenarioAgent.ts     # Per-scenario stress-test forecasts
│   ├── teamDynamics.ts      # Team fit and archetype balance analysis
│   ├── decisionSynthesis.ts # Streaming executive brief + final rankings
│   ├── factExtractionAgent.ts   # Verifiable fact extraction (no-LLM fallback)
│   ├── contradictionAgent.ts    # Internal consistency checks
│   ├── benchmarkAgent.ts        # Ideal role benchmark profile generation
│   ├── profileIngestion.ts  # Parses pasted text / PDF into Candidate
│   ├── webResearch.ts       # Tavily-powered candidate enrichment
│   └── interviewAgent.ts    # Interview question generation
├── components/
│   ├── charts/      # RadarChart, ScoreBar
│   ├── dashboard/   # CandidateCard, Rankings, TeamImpact, DecisionBrief, PipelineStatus
│   ├── input/       # InputWizard, RoleForm, CandidateInput, TeamInput
│   ├── layout/      # AppShell, Header
│   └── ui/          # shadcn/ui primitives
├── data/            # synthetic.ts — pre-computed demo rankings and brief
├── lib/
│   ├── openai.ts        # callAgent() + callAgentStream() wrappers for AzureOpenAI
│   ├── tavily.ts        # Web research client
│   ├── session.ts       # localStorage session persistence
│   ├── scenarios.ts     # 4 BMW strategic scenario configs
│   ├── calibration.ts   # LLM score calibration (pure math)
│   ├── dataCompleteness.ts  # Candidate profile completeness scoring
│   ├── sensitivity.ts   # Sensitivity analysis under alternate weight presets
│   └── exportCsv.ts     # Rankings CSV export
└── types/
    ├── index.ts         # Core domain types (Candidate, Role, CandidateRanking, etc.)
    └── precision.ts     # Precision metric types (DataCompletenessResult, BenchmarkProfile, etc.)
```

## License

Internal BMW Group project — not for public distribution.
