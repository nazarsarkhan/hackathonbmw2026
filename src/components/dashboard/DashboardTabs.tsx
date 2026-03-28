import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { RankingsTab } from './RankingsTab';
import { TeamImpactTab } from './TeamImpactTab';
import { DecisionBriefTab } from './DecisionBriefTab';
import { AuditTrail } from './AuditTrail';
import { ConfidenceGauge } from './ConfidenceGauge';
import { PrecisionDashboard } from './PrecisionDashboard';
import type { CandidateRanking, ScenarioConfig, DecisionBrief, TeamMember, Role, AuditEntry } from '@/types';
import type { PrecisionMetrics, BenchmarkProfile } from '@/types/precision';
import { Trophy, Users, FileText, Clock, ShieldCheck } from 'lucide-react';

interface DashboardTabsProps {
  rankings: CandidateRanking[];
  scenarios: ScenarioConfig[];
  brief: DecisionBrief | null;
  team: TeamMember[];
  role: Role | null;
  shortlistedIds: string[];
  scoreDeltaMap: Record<string, number>;
  auditLog: AuditEntry[];
  precisionMap: Record<string, PrecisionMetrics>;
  benchmark: BenchmarkProfile | null;
  onShortlistToggle: (id: string) => void;
  onAuditExport: () => void;
}

export function DashboardTabs({
  rankings, scenarios, brief, team, role,
  shortlistedIds, scoreDeltaMap, auditLog,
  precisionMap, benchmark,
  onShortlistToggle, onAuditExport,
}: DashboardTabsProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Analysis Results</h1>
          <p className="text-muted-foreground text-sm mt-1">Assessment complete. Explore the results below.</p>
        </div>
      </div>

      {/* Confidence gauge — derived algorithmically, zero AI */}
      {rankings.length >= 2 && <ConfidenceGauge rankings={rankings} />}

      <Tabs defaultValue="rankings">
        <TabsList className="bg-card border border-border">
          <TabsTrigger value="rankings" className="gap-1.5">
            <Trophy className="size-3.5" /> Rankings
          </TabsTrigger>
          <TabsTrigger value="team" className="gap-1.5">
            <Users className="size-3.5" /> Team Impact
          </TabsTrigger>
          <TabsTrigger value="brief" className="gap-1.5">
            <FileText className="size-3.5" /> Decision Brief
          </TabsTrigger>
          <TabsTrigger value="precision" className="gap-1.5">
            <ShieldCheck className="size-3.5" /> Precision
          </TabsTrigger>
          <TabsTrigger value="audit" className="gap-1.5">
            <Clock className="size-3.5" /> Audit Log
            {auditLog.length > 0 && (
              <span className="ml-1 text-[0.6rem] bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full">
                {auditLog.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="rankings" className="mt-6">
          <RankingsTab
            rankings={rankings}
            scenarios={scenarios}
            role={role}
            shortlistedIds={shortlistedIds}
            scoreDeltaMap={scoreDeltaMap}
            onShortlistToggle={onShortlistToggle}
            onExport={onAuditExport}
          />
        </TabsContent>

        <TabsContent value="team" className="mt-6">
          <TeamImpactTab rankings={rankings} team={team} />
        </TabsContent>

        <TabsContent value="brief" className="mt-6">
          <DecisionBriefTab brief={brief} />
        </TabsContent>

        <TabsContent value="precision" className="mt-6">
          <PrecisionDashboard
            rankings={rankings}
            precisionMap={precisionMap}
            benchmark={benchmark}
          />
        </TabsContent>

        <TabsContent value="audit" className="mt-6">
          <AuditTrail entries={auditLog} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
