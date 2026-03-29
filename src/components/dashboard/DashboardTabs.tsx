import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { RankingsTab } from './RankingsTab';
import { TeamImpactTab } from './TeamImpactTab';
import { DecisionBriefTab } from './DecisionBriefTab';
import { ConfidenceGauge } from './ConfidenceGauge';
import { PrecisionDashboard } from './PrecisionDashboard';
import { CandidateChat } from './CandidateChat';
import { CustomScenarioBuilder } from './CustomScenarioBuilder';
import type {
  CandidateRanking, ScenarioConfig, DecisionBrief, TeamMember, Role, AuditEntry,
  CustomScenarioResult,
} from '@/types';
import type { PrecisionMetrics, BenchmarkProfile } from '@/types/precision';
import { Trophy, Users, FileText, ShieldCheck, Sparkles } from 'lucide-react';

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
  customScenarioResult: CustomScenarioResult | null;
  customScenarioLoading: boolean;
  onShortlistToggle: (id: string) => void;
  onAuditExport: () => void;
  onScenariosChange: (scenarios: ScenarioConfig[]) => void;
  onCustomScenarioResult: (result: CustomScenarioResult) => void;
  onCustomScenarioLoading: (loading: boolean) => void;
}

export function DashboardTabs({
  rankings, scenarios, brief, team, role,
  shortlistedIds, scoreDeltaMap, auditLog: _auditLog,
  precisionMap, benchmark,
  customScenarioResult, customScenarioLoading,
  onShortlistToggle, onAuditExport, onScenariosChange,
  onCustomScenarioResult, onCustomScenarioLoading,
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
        <TabsList className="bg-card border border-border flex-wrap h-auto gap-0.5">
          <TabsTrigger value="rankings" className="gap-1.5">
            <Trophy className="size-3.5" /> Rankings
          </TabsTrigger>
          <TabsTrigger value="team" className="gap-1.5">
            <Users className="size-3.5" /> Team Impact
          </TabsTrigger>
          <TabsTrigger value="brief" className="gap-1.5">
            <FileText className="size-3.5" /> Decision Brief
          </TabsTrigger>
          <TabsTrigger value="scenarios" className="gap-1.5">
            <Sparkles className="size-3.5" /> Scenarios+
          </TabsTrigger>
          <TabsTrigger value="precision" className="gap-1.5">
            <ShieldCheck className="size-3.5" /> Precision
          </TabsTrigger>
        </TabsList>

        <TabsContent value="rankings" className="mt-6">
          <RankingsTab
            rankings={rankings}
            scenarios={scenarios}
            role={role}
            shortlistedIds={shortlistedIds}
            scoreDeltaMap={scoreDeltaMap}
            benchmark={benchmark}
            onShortlistToggle={onShortlistToggle}
            onExport={onAuditExport}
            onScenariosChange={onScenariosChange}
          />
        </TabsContent>

        <TabsContent value="team" className="mt-6">
          <TeamImpactTab rankings={rankings} team={team} />
        </TabsContent>

        <TabsContent value="brief" className="mt-6">
          <DecisionBriefTab
            brief={brief}
            rankings={rankings}
            role={role}
          />
        </TabsContent>

        <TabsContent value="scenarios" className="mt-6">
          <CustomScenarioBuilder
            rankings={rankings}
            result={customScenarioResult}
            loading={customScenarioLoading}
            onResult={onCustomScenarioResult}
            onLoadingChange={onCustomScenarioLoading}
          />
        </TabsContent>

        <TabsContent value="precision" className="mt-6">
          <PrecisionDashboard
            rankings={rankings}
            precisionMap={precisionMap}
            benchmark={benchmark}
          />
        </TabsContent>
      </Tabs>

      {/* Floating AI chat — accessible from anywhere in the dashboard */}
      {rankings.length > 0 && (
        <CandidateChat rankings={rankings} role={role} />
      )}
    </div>
  );
}
