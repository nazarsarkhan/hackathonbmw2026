import type { Role } from '@/types';

export interface RoleTemplate {
  label: string;
  icon: string;
  role: Role;
}

export const BMW_ROLE_TEMPLATES: RoleTemplate[] = [
  {
    label: 'VP Engineering — Autonomous Driving',
    icon: '🚗',
    role: {
      title: 'VP of Engineering, Autonomous Driving',
      businessUnit: 'Autonomous Driving Division',
      strategicContext:
        'BMW is accelerating its Level 3–4 autonomous vehicle roadmap with planned deployment across flagship models by 2027. This role leads a 400-person engineering organization responsible for sensor fusion, AI perception stacks, and safety validation — operating under strict TÜV and ISO 26262 compliance requirements.',
      currentChallenges:
        'Regulatory approval timelines in EU and US are diverging. Talent competition with Tesla, Waymo, and Mobileye is intense. The current stack has technical debt from a 2020 acquisition that must be modernized without halting ongoing development cycles.',
      keyRequirements: [
        '10+ years engineering leadership in automotive or robotics',
        'Deep experience with safety-critical system certification',
        'Proven ability to scale cross-functional R&D teams',
        'Strong stakeholder management with regulatory bodies',
      ],
    },
  },
  {
    label: 'Chief Sustainability Officer',
    icon: '🌱',
    role: {
      title: 'Chief Sustainability Officer',
      businessUnit: 'Corporate Strategy & ESG',
      strategicContext:
        'BMW has committed to 40% CO₂ reduction across the full vehicle lifecycle by 2030 and full carbon neutrality by 2050. This CSO role must translate ambitious ESG commitments into operational reality across 31 production sites, a complex global supply chain, and the full EV transition.',
      currentChallenges:
        'Scope 3 emissions from the supply chain account for 85% of BMW\'s carbon footprint and remain difficult to measure and reduce. Investor ESG scrutiny has intensified. Internal culture change — shifting 140,000 employees toward sustainability mindset — is slower than target.',
      keyRequirements: [
        'Executive ESG strategy experience in manufacturing or automotive',
        'Deep knowledge of GHG Protocol, TCFD, and EU Taxonomy',
        'Ability to drive culture change at enterprise scale',
        'Experience managing regulatory relationships on environmental compliance',
      ],
    },
  },
  {
    label: 'President — APAC Region',
    icon: '🌏',
    role: {
      title: 'President, Asia Pacific',
      businessUnit: 'APAC Regional Operations',
      strategicContext:
        'China represents 33% of BMW\'s global sales and is BMW\'s fastest-growing EV market. The APAC President leads a $18B revenue region spanning China, Japan, South Korea, India, and Southeast Asia — navigating intense local competition from BYD, NIO, and Tata Motors while managing joint venture complexity in China.',
      currentChallenges:
        'Chinese consumers increasingly prefer domestic EV brands with faster software iteration cycles. BMW\'s local digital services and OTA update cadence lag competitors by 6–12 months. The India market opportunity is large but regulatory and infrastructure barriers remain high.',
      keyRequirements: [
        'Senior P&L leadership in APAC, ideally automotive or premium consumer goods',
        'Deep China market expertise and Mandarin fluency preferred',
        'Experience navigating joint venture governance',
        'Track record of localization strategy and brand positioning',
      ],
    },
  },
  {
    label: 'CFO — Digital & Software Division',
    icon: '💻',
    role: {
      title: 'CFO, Digital & Software Division',
      businessUnit: 'BMW Digital GmbH',
      strategicContext:
        'BMW\'s software-defined vehicle strategy requires a dedicated digital P&L with SaaS-like economics — recurring revenue from connected services, over-the-air feature unlocks, and subscription offerings. This CFO must bridge automotive finance discipline with tech-company financial modeling.',
      currentChallenges:
        'The division is pre-profitability and must demonstrate a credible path to positive contribution margin by 2026. Budgeting cycles clash between traditional 3-year automotive planning horizons and the 6-week sprint cadence of software teams. M&A integration of two recent startups is creating reporting complexity.',
      keyRequirements: [
        'CFO or VP Finance experience in both tech and industrial/automotive contexts',
        'Deep expertise in SaaS metrics and recurring revenue modeling',
        'M&A integration and post-merger reporting experience',
        'Ability to build finance function from startup-phase to scale',
      ],
    },
  },
  {
    label: 'VP Supply Chain — Battery & EV',
    icon: '⚡',
    role: {
      title: 'VP Supply Chain, Battery & EV Components',
      businessUnit: 'Procurement & Supply Chain Management',
      strategicContext:
        'BMW requires 30+ GWh of battery cell capacity annually by 2030, sourced from a diversified set of cell suppliers across Europe, Asia, and North America. This VP owns the end-to-end battery supply chain strategy including supplier qualification, capacity reservation contracts, raw material sourcing (lithium, cobalt, nickel), and supply risk hedging.',
      currentChallenges:
        'Geopolitical concentration risk: 68% of current cell supply comes from Asia. EU Battery Regulation and US IRA domestic content rules require rapid supply chain restructuring. Critical mineral price volatility is creating $400M+ in annual budget uncertainty.',
      keyRequirements: [
        'Senior supply chain leadership in automotive, energy storage, or electronics',
        'Direct experience with battery cell procurement or cathode materials sourcing',
        'Strong financial acumen for commodity hedging and long-term contract structuring',
        'Track record of supplier diversification in politically sensitive geographies',
      ],
    },
  },
];
