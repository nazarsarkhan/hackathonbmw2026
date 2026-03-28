import type { ScenarioConfig } from '@/types';

export const defaultScenarios: ScenarioConfig[] = [
  {
    id: 'scenario-ev',
    name: 'EV Transition Crisis',
    description:
      'BMW faces accelerating pressure to shift its iconic combustion lineup to fully electric platforms by 2030. Legacy supplier contracts, retooling billions in manufacturing capacity, and retraining thousands of engineers create compounding execution risk. The leader must navigate this transformation without sacrificing BMWs premium brand identity or short-term profitability.',
    weight: 30,
  },
  {
    id: 'scenario-supply',
    name: 'Supply Chain Disruption',
    description:
      'Critical semiconductor and battery-cell supply chains face simultaneous disruption from geopolitical tensions in East Asia and new EU raw-material sourcing regulations. Production lines across Munich, Dingolfing, and Spartanburg risk extended shutdowns, threatening delivery commitments for the next two quarters. The leader must rapidly diversify sourcing, negotiate emergency allocations, and maintain dealer confidence.',
    weight: 25,
  },
  {
    id: 'scenario-regulatory',
    name: 'Regulatory Compliance Shift',
    description:
      'A sweeping new EU Digital & Autonomous Vehicle Act mandates real-time data transparency, cybersecurity certification, and AI-decision auditability for all Level 3+ driving systems by Q1 2027. Non-compliance carries fines up to 4% of global revenue and potential market-access restrictions in key European markets. The leader must align engineering, legal, and government-affairs teams to meet these requirements while keeping the autonomous driving roadmap on track.',
    weight: 25,
  },
  {
    id: 'scenario-apac',
    name: 'Market Expansion APAC',
    description:
      'BMW targets aggressive growth in China, India, and Southeast Asia where local EV competitors like BYD, Tata, and VinFast are rapidly capturing market share with lower-cost connected vehicles. Success requires localized digital services, regional manufacturing partnerships, and culturally adapted autonomous-driving strategies. The leader must build a credible APAC growth playbook without diluting the global brand or over-extending capital.',
    weight: 20,
  },
];
