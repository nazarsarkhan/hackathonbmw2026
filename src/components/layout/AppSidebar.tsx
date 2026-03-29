import { Moon, Sun, Sparkles, RotateCcw, CheckCircle2, Circle, Loader2, Star, History } from 'lucide-react';
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { ScenarioConfig, Role } from '@/types';

interface AppSidebarProps {
  currentView: 'input' | 'processing' | 'dashboard';
  wizardStep: number;
  role: Role | null;
  scenarios: ScenarioConfig[];
  dark: boolean;
  shortlistCount: number;
  sessionMeta: { savedAt: string; candidateCount: number } | null;
  onLoadDemo: () => void;
  onNewAnalysis: () => void;
  onScenariosChange: (s: ScenarioConfig[]) => void;
  onToggleTheme: () => void;
  onResumeSession: () => void;
}

const WORKFLOW_STEPS = [
  { step: 1, label: 'Define Role' },
  { step: 2, label: 'Add Candidates' },
  { step: 3, label: 'Run Analysis' },
];

function formatSessionTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHrs = Math.floor(diffMins / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  return d.toLocaleDateString();
}

export function AppSidebar({
  currentView, wizardStep, role, scenarios, dark, shortlistCount, sessionMeta,
  onLoadDemo, onNewAnalysis, onScenariosChange, onToggleTheme, onResumeSession,
}: AppSidebarProps) {
  const handleSliderChange = (scenarioId: string, newValue: number) => {
    const updated = scenarios.map((s) => s.id === scenarioId ? { ...s, weight: newValue } : s);
    const total = updated.reduce((sum, s) => sum + s.weight, 0);
    if (total > 0) {
      onScenariosChange(updated.map((s) => ({ ...s, weight: Math.round((s.weight / total) * 100) })));
    } else {
      onScenariosChange(updated);
    }
  };

  return (
    <Sidebar>
      {/* ── Header ── */}
      <SidebarHeader>
        <div className="flex items-center gap-3">
          <div className="shrink-0 size-8">
            <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="size-8">
              <circle cx="16" cy="16" r="15" stroke="#2563eb" strokeWidth="1.5" />
              <circle cx="16" cy="16" r="10.5" stroke="#2563eb" strokeWidth="0.75" />
              <path d="M16 5.5 A10.5 10.5 0 0 0 5.5 16 L16 16 Z" fill="white" fillOpacity="0.15" />
              <path d="M16 16 L26.5 16 A10.5 10.5 0 0 1 16 26.5 Z" fill="white" fillOpacity="0.15" />
              <path d="M16 5.5 A10.5 10.5 0 0 1 26.5 16 L16 16 Z" fill="#2563eb" fillOpacity="0.85" />
              <path d="M5.5 16 A10.5 10.5 0 0 0 16 26.5 L16 16 Z" fill="#2563eb" fillOpacity="0.85" />
            </svg>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-sidebar-foreground leading-tight truncate">
              Decision Intelligence
            </span>
            <span className="text-[0.6rem] text-sidebar-foreground/40 uppercase tracking-widest font-medium">
              BMW Group · Cockpit
            </span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {/* ── Workflow ── */}
        <SidebarGroup>
          <SidebarGroupLabel>Workflow</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {WORKFLOW_STEPS.map(({ step, label }) => {
                const isDashboard = currentView === 'dashboard';
                const isProcessing = currentView === 'processing';
                const isComplete = isDashboard || (currentView === 'input' && wizardStep > step);
                const isActive = currentView === 'input' && wizardStep === step;
                const isLoading = isProcessing && step === 3;
                return (
                  <SidebarMenuItem key={step}>
                    <SidebarMenuButton isActive={isActive} className="cursor-default">
                      {isLoading ? (
                        <Loader2 className="size-3.5 text-primary animate-spin shrink-0" />
                      ) : isComplete ? (
                        <CheckCircle2 className="size-3.5 text-green-500 shrink-0" />
                      ) : (
                        <Circle className={`size-3.5 shrink-0 ${isActive ? 'text-primary' : 'text-sidebar-foreground/25'}`} />
                      )}
                      <span className={`text-xs ${isActive ? 'text-sidebar-foreground font-medium' : isComplete ? 'text-sidebar-foreground/60' : 'text-sidebar-foreground/35'}`}>
                        {label}
                      </span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        {/* ── Shortlist count (dashboard only) ── */}
        {currentView === 'dashboard' && shortlistCount > 0 && (
          <>
            <SidebarGroup>
              <SidebarGroupContent>
                <div className="px-2 py-2 rounded-md bg-purple-500/10 border border-purple-500/20 flex items-center gap-2">
                  <Star className="size-3.5 text-purple-400 fill-purple-400 shrink-0" />
                  <span className="text-xs text-purple-300 font-medium">
                    {shortlistCount} candidate{shortlistCount > 1 ? 's' : ''} shortlisted
                  </span>
                </div>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarSeparator />
          </>
        )}

        {/* ── Current Role ── */}
        {role && (
          <>
            <SidebarGroup>
              <SidebarGroupLabel>Current Role</SidebarGroupLabel>
              <SidebarGroupContent>
                <div className="px-2 py-2 rounded-md bg-sidebar-accent/50 space-y-1.5">
                  <p className="text-xs font-medium text-sidebar-foreground leading-snug">{role.title}</p>
                  {role.businessUnit && (
                    <Badge variant="outline" className="text-[0.6rem] py-0 px-1.5 h-4 border-primary/40 text-primary bg-primary/5">
                      {role.businessUnit}
                    </Badge>
                  )}
                </div>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarSeparator />
          </>
        )}

        {/* ── Scenario weights ── */}
        <SidebarGroup>
          <SidebarGroupLabel>Scenario Weights</SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="space-y-3.5 px-1">
              {scenarios.map((s) => (
                <div key={s.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[0.65rem] text-sidebar-foreground/65 leading-tight flex-1 min-w-0 truncate">{s.name}</span>
                    <span className="text-[0.65rem] text-primary font-semibold tabular-nums shrink-0">{s.weight}%</span>
                  </div>
                  <div className="relative flex items-center h-4">
                    {/* track background */}
                    <div className="absolute inset-x-0 h-1 rounded-full bg-muted" />
                    {/* filled portion */}
                    <div
                      className="absolute left-0 h-1 rounded-full bg-primary"
                      style={{ width: `${s.weight}%` }}
                    />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={s.weight}
                      onChange={(e) => handleSliderChange(s.id, Number(e.target.value))}
                      className="relative w-full appearance-none bg-transparent cursor-pointer z-10
                        [&::-webkit-slider-thumb]:appearance-none
                        [&::-webkit-slider-thumb]:size-3
                        [&::-webkit-slider-thumb]:rounded-full
                        [&::-webkit-slider-thumb]:bg-white
                        [&::-webkit-slider-thumb]:border
                        [&::-webkit-slider-thumb]:border-ring
                        [&::-webkit-slider-runnable-track]:bg-transparent
                        [&::-moz-range-thumb]:size-3
                        [&::-moz-range-thumb]:rounded-full
                        [&::-moz-range-thumb]:bg-white
                        [&::-moz-range-thumb]:border
                        [&::-moz-range-thumb]:border-solid
                        [&::-moz-range-thumb]:border-ring
                        [&::-moz-range-track]:bg-transparent"
                    />
                  </div>
                </div>
              ))}
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* ── Footer ── */}
      <SidebarFooter>
        {/* Resume session */}
        {sessionMeta && currentView === 'input' && (
          <button
            onClick={onResumeSession}
            className="flex items-center gap-2 w-full rounded-md px-2 py-2 text-xs bg-primary/5 border border-primary/20 text-primary hover:bg-primary/10 transition-colors"
          >
            <History className="size-3.5 shrink-0" />
            <div className="flex flex-col items-start min-w-0">
              <span className="font-medium">Resume session</span>
              <span className="text-[0.6rem] text-primary/60 truncate w-full">
                {sessionMeta.candidateCount} candidates · {formatSessionTime(sessionMeta.savedAt)}
              </span>
            </div>
          </button>
        )}

        <Button onClick={onLoadDemo} variant="outline" size="sm"
          className="w-full gap-1.5 border-primary/30 text-primary hover:bg-primary/10 hover:text-primary text-xs">
          <Sparkles className="size-3.5" /> Load Demo Data
        </Button>

        {currentView === 'dashboard' && (
          <Button onClick={onNewAnalysis} variant="outline" size="sm"
            className="w-full gap-1.5 text-xs border-border text-muted-foreground hover:text-foreground">
            <RotateCcw className="size-3.5" /> New Analysis
          </Button>
        )}

        <button onClick={onToggleTheme}
          className="flex items-center justify-center gap-2 w-full rounded-md px-2 py-1.5 text-xs text-sidebar-foreground/50 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors">
          {dark ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
          {dark ? 'Light mode' : 'Dark mode'}
        </button>
      </SidebarFooter>
    </Sidebar>
  );
}
