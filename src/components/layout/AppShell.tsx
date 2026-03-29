import { useState, useEffect } from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import type { ScenarioConfig, Role } from '@/types';

interface AppShellProps {
  children: React.ReactNode;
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

export function AppShell({
  children,
  currentView,
  wizardStep,
  role,
  scenarios,
  dark,
  shortlistCount,
  sessionMeta,
  onLoadDemo,
  onNewAnalysis,
  onScenariosChange,
  onToggleTheme,
  onResumeSession,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 768);

  // Auto-collapse sidebar when viewport narrows below md breakpoint
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth < 768) setSidebarOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <SidebarProvider open={sidebarOpen} onOpenChange={setSidebarOpen}>
      <AppSidebar
        currentView={currentView}
        wizardStep={wizardStep}
        role={role}
        scenarios={scenarios}
        dark={dark}
        shortlistCount={shortlistCount}
        sessionMeta={sessionMeta}
        onLoadDemo={onLoadDemo}
        onNewAnalysis={onNewAnalysis}
        onScenariosChange={onScenariosChange}
        onToggleTheme={onToggleTheme}
        onResumeSession={onResumeSession}
      />

      <div className="flex flex-col flex-1 min-w-0 min-h-screen bg-background text-foreground">
        {/* Thin top bar */}
        <div className="sticky top-0 z-40 flex items-center gap-3 h-12 px-4 border-b border-border bg-background/95 backdrop-blur-md shrink-0">
          <SidebarTrigger />
          <div className="h-4 w-px bg-border" />
          <span className="text-xs text-muted-foreground font-medium tracking-wide">BMW Group</span>
        </div>
        <div className="h-[2px] bg-gradient-to-r from-transparent via-primary/60 to-transparent shrink-0" />

        <main className="flex-1 max-w-6xl w-full mx-auto px-3 py-4 sm:px-6 sm:py-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
