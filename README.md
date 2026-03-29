# BMW Decision Intelligence Cockpit

> **BMW Group Hackathon 2026** — AI-powered executive hiring decision support tool

An intelligent cockpit that evaluates leadership candidates through a multi-agent AI analysis pipeline — delivering ranked assessments, team impact forecasts, and streaming executive decision briefs in minutes instead of weeks.

---

## The Problem

Executive hiring at BMW involves dozens of stakeholders, weeks of deliberation, and inherent bias from manual gut-feel scoring. Decisions lack auditability, ranking rationale is opaque, and score inflation from human reviewers makes comparison unreliable.

## Our Solution

A single-page cockpit where an HR executive defines a role, adds candidates (form / paste / PDF / web research), and within minutes receives:

- **Ranked candidates** with composite scores across 4 weighted dimensions
- **AI-calibrated scores** that correct for LLM positivity bias
- **Team dynamics forecast** showing archetype synergy/friction if a candidate is hired
- **Streaming decision brief** ready to present to the board
- **Full audit trail** for compliance and transparency

---

## Key Features

| Feature | Description |
|---|---|
| Multi-Agent Pipeline | 5 agents run concurrently per candidate: fit, leadership, scenario resilience, fact extraction, team dynamics |
| Precision Layer | Pure-math LLM bias calibration, contradiction detection, assessment variance, data completeness |
| Sensitivity Analysis | Rankings re-computed across 6 weight presets — instantly shows which candidates are rank-stable |
| Leadership Archetypes | Visionary / Operator / Diplomat / Disruptor / Stabilizer — with team composition impact |
| Adaptive JD | Context agent generates a scenario-weighted job description that biases all downstream scoring |
| Interview Packs | Gap-focused interview questions targeting each candidate's lowest-scoring dimension |
| Audit Trail | Immutable timestamped log of every action, weight change, and analysis trigger |
| Graceful Degradation | Missing APIs → synthetic fallbacks. App never hard-crashes in demo conditions |
| Session Persistence | Full dashboard state auto-saved to localStorage; resumable across reloads |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite 8 |
| Styling | Tailwind CSS 4 + shadcn/ui |
| Charts | Recharts |
| AI Backend | Azure OpenAI (GPT-4o-mini) |
| Web Research | Tavily API (optional) |

---

## Getting Started

### Prerequisites

- Node.js 18+
- Azure OpenAI deployment — or skip and use **Load Demo Data** for instant zero-config demo

### Install

```bash
npm install
```

### Configure

Copy `.env.example` to `.env`:

```env
VITE_AZURE_OPENAI_ENDPOINT=https://<your-resource>.openai.azure.com/
VITE_AZURE_OPENAI_API_KEY=<your-api-key>
VITE_AZURE_OPENAI_DEPLOYMENT=gpt-4o-mini
VITE_AZURE_OPENAI_API_VERSION=2024-10-01-preview
VITE_TAVILY_API_KEY=<optional>        # omit to skip web research
```

### Run

```bash
npm run dev       # dev server at http://localhost:5173
npm run build     # production build
npm run preview   # preview production build
npm run lint      # ESLint
```

> **No API keys?** Click **Load Demo Data** in the sidebar — 5 pre-computed VP candidates load instantly with full analysis, rankings, and decision brief.

---

## Architecture

### Pipeline Stages

```
[1] understanding   contextAgent → AdaptiveJD (scenario-weighted job description)

[2] analysis        per candidate, all run concurrently:
                    ├── assessmentAgent    → fit score + variance
                    ├── leadershipProfile  → archetype + scores
                    ├── scenarioAgent      → per-scenario forecasts
                    ├── factExtractionAgent→ verifiable facts
                    └── teamDynamics       → synergy / friction (after leadership)

                    pure-math (no LLM):
                    ├── scoreDataCompleteness
                    └── calibrateRanking

[3] synthesis       contradictionAgent  × each ranking
                    benchmarkAgent      → ideal role profile
                    decisionSynthesis   → streaming executive brief
```

### Composite Score Formula

```
score = 30% fit + 20% leadership + 30% scenario + 20% team fit
```

Scenario sub-weights (4 BMW scenarios) are user-adjustable via sidebar sliders and normalize to 100%. Re-ranking is instant and client-side.

### Precision Layer (Zero LLM Cost)

- **Calibration**: mean-shift −10pts, variance compression toward 52, confidence penalty
- **Completeness**: bio length, achievement density, leadership signal count
- **Variance**: stdDev across dimensions → `high / medium / low` reliability
- **Contradictions**: cross-checks assessment vs. leadership vs. scenario scores
- **Benchmark gap**: compares top candidate against ideal role profile

---

## Project Structure

```
src/
├── agents/
│   ├── pipeline.ts            # 3-stage orchestrator
│   ├── contextAgent.ts        # AdaptiveJD generation
│   ├── assessmentAgent.ts     # Role-fit scoring
│   ├── leadershipProfile.ts   # Archetype classification
│   ├── scenarioAgent.ts       # Scenario stress-tests
│   ├── teamDynamics.ts        # Team fit & balance
│   ├── decisionSynthesis.ts   # Streaming decision brief
│   ├── factExtractionAgent.ts # Verifiable fact extraction
│   ├── contradictionAgent.ts  # Consistency checks
│   ├── benchmarkAgent.ts      # Ideal profile generation
│   ├── profileIngestion.ts    # Text/PDF → Candidate
│   ├── webResearch.ts         # Tavily enrichment
│   └── interviewAgent.ts      # Interview question generation
├── components/
│   ├── charts/                # RadarChart, ScoreBar, ArchetypeDonut
│   ├── dashboard/             # CandidateCard, Rankings, TeamImpact, DecisionBrief, Precision
│   ├── input/                 # InputWizard, RoleForm, CandidateInput, TeamInput
│   ├── layout/                # AppShell, AppSidebar, Header
│   └── ui/                    # shadcn/ui primitives
├── data/
│   └── synthetic.ts           # Pre-computed demo — 5 candidates, full pipeline output
├── lib/
│   ├── openai.ts              # callAgent() + callAgentStream()
│   ├── session.ts             # localStorage persistence (debounced 1.5s)
│   ├── scenarios.ts           # 4 BMW strategic scenarios
│   ├── calibration.ts         # LLM bias correction
│   ├── dataCompleteness.ts    # Profile completeness scoring
│   ├── sensitivity.ts         # Alternate-weight sensitivity matrix
│   └── exportCsv.ts           # Rankings CSV export
└── types/
    ├── index.ts               # Core domain types
    └── precision.ts           # Precision metric types
```

---

## BMW Strategic Scenarios

The cockpit ships with 4 BMW-specific scenarios. Weights are adjustable in real time:

1. **EV Transition Crisis** — battery supply chain disruption, technology pivot speed
2. **Supply Chain Disruption** — vendor resilience, logistics under uncertainty
3. **Regulatory Compliance Shift** — safety-critical delivery, regulatory navigation
4. **Market Expansion APAC** — cross-cultural execution, regional market entry

---

## Demo Walkthrough

1. Click **Load Demo Data** — instantly loads 5 VP-of-Autonomous-Driving candidates
2. Explore the **Rankings** tab — adjust scenario weights in the sidebar and watch scores update live
3. Open any candidate card — review leadership archetype, scenario forecasts, and precision metrics
4. Check the **Team Impact** tab — see archetype balance and projected team dynamics
5. Read the **Decision Brief** tab — board-ready executive summary
6. Export rankings as CSV or review the **Audit Trail**

---
