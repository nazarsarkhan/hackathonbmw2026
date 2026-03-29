import { useState } from 'react';
import { cn } from '@/lib/utils';
import { ArchetypeDonut } from '@/components/charts/ArchetypeDonut';
import type { CandidateRanking, TeamMember, LeadershipArchetype } from '@/types';

interface TeamImpactTabProps {
  rankings: CandidateRanking[];
  team: TeamMember[];
}

const ARCHETYPES: LeadershipArchetype[] = ['Visionary', 'Operator', 'Diplomat', 'Disruptor', 'Stabilizer'];

const archetypeColorMap: Record<LeadershipArchetype, string> = {
  Visionary:  'bg-purple-500',
  Operator:   'bg-blue-500',
  Diplomat:   'bg-green-500',
  Disruptor:  'bg-orange-500',
  Stabilizer: 'bg-gray-500',
};

const archetypeTextMap: Record<LeadershipArchetype, string> = {
  Visionary:  'text-purple-400',
  Operator:   'text-blue-400',
  Diplomat:   'text-green-400',
  Disruptor:  'text-orange-400',
  Stabilizer: 'text-gray-400',
};

interface DistributionBlockProps {
  distribution: Record<LeadershipArchetype, number>;
  total: number;
  highlightArchetype?: LeadershipArchetype;
}

function DistributionBlock({ distribution, total, highlightArchetype }: DistributionBlockProps) {
  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
      <ArchetypeDonut distribution={distribution} label="members" size={120} />
      <div className="flex-1 space-y-2 min-w-0 w-full sm:w-auto">
        {ARCHETYPES.filter((a) => distribution[a] > 0).map((a) => {
          const isHighlighted = a === highlightArchetype;
          return (
            <div key={a} className="space-y-0.5">
              <div className="flex items-center justify-between text-xs">
                <span className={cn('font-medium', archetypeTextMap[a], isHighlighted && 'underline decoration-dotted')}>
                  {a} {isHighlighted && <span className="text-[0.6rem] text-primary ml-1">+1 new</span>}
                </span>
                <span className="text-muted-foreground">{distribution[a]}</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className={cn('h-full rounded-full transition-all duration-300', archetypeColorMap[a])}
                  style={{ width: `${total > 0 ? (distribution[a] / total) * 100 : 0}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function TeamImpactTab({ rankings, team }: TeamImpactTabProps) {
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);

  const currentDist = Object.fromEntries(ARCHETYPES.map((a) => [a, 0])) as Record<LeadershipArchetype, number>;
  team.forEach((m) => { currentDist[m.archetype]++; });

  const selectedRanking = rankings.find((r) => r.candidateId === selectedCandidateId);
  const selectedArchetype = selectedRanking?.leadershipProfile?.primaryArchetype;

  const projectedDist = { ...currentDist };
  if (selectedArchetype) projectedDist[selectedArchetype]++;

  const totalCurrent   = Object.values(currentDist).reduce((a, b) => a + b, 0);
  const totalProjected = Object.values(projectedDist).reduce((a, b) => a + b, 0);

  const teamDynamics = selectedRanking?.teamDynamics;

  return (
    <div className="space-y-6">
      {/* Candidate selector */}
      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        {rankings.map((r) => (
          <button
            key={r.candidateId}
            onClick={() => setSelectedCandidateId(selectedCandidateId === r.candidateId ? null : r.candidateId)}
            className={cn(
              'px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-all border',
              selectedCandidateId === r.candidateId
                ? 'bg-primary/15 text-primary border-primary/30'
                : 'bg-card text-muted-foreground border-border hover:text-foreground'
            )}
          >
            {r.candidateName}
          </button>
        ))}
      </div>

      {/* Donut + bar charts side by side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Current team */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-medium text-muted-foreground">Current Team Balance</h3>
          {totalCurrent === 0 ? (
            <p className="text-muted-foreground text-xs">No team members added.</p>
          ) : (
            <DistributionBlock distribution={currentDist} total={totalCurrent} />
          )}
        </div>

        {/* Projected distribution */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-4">
          <h3 className="text-sm font-medium text-muted-foreground">
            {selectedRanking ? `With ${selectedRanking.candidateName}` : 'Projected Balance'}
          </h3>
          {selectedRanking ? (
            <DistributionBlock distribution={projectedDist} total={totalProjected} highlightArchetype={selectedArchetype} />
          ) : (
            <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">
              Select a candidate above to see projected team composition.
            </div>
          )}
        </div>
      </div>

      {/* Team Dynamics details */}
      {teamDynamics && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { title: 'Complementary Strengths', items: teamDynamics.complementaryStrengths, color: 'text-green-400', dot: 'bg-green-400' },
            { title: 'Blind Spots',              items: teamDynamics.blindSpots,              color: 'text-amber-400', dot: 'bg-amber-400' },
            { title: 'Friction Risks',           items: teamDynamics.frictionRisks,           color: 'text-red-400',   dot: 'bg-red-400'   },
            { title: 'Synergy Opportunities',    items: teamDynamics.synergyOpportunities,    color: 'text-primary',   dot: 'bg-primary'   },
          ].map(({ title, items, color, dot }) => (
            <div key={title} className="bg-card border border-border rounded-xl p-6 space-y-3">
              <h4 className={cn('text-sm font-medium', color)}>{title}</h4>
              <div className="space-y-1.5">
                {items.map((s, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div className={cn('size-1.5 rounded-full mt-1.5 shrink-0', dot)} />
                    <span className="text-card-foreground text-sm">{s}</span>
                  </div>
                ))}
                {items.length === 0 && <span className="text-muted-foreground text-sm">None identified.</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {!selectedRanking && rankings.length > 0 && (
        <div className="text-center py-8 text-muted-foreground text-sm">
          Click a candidate above to see detailed team impact analysis.
        </div>
      )}
    </div>
  );
}
