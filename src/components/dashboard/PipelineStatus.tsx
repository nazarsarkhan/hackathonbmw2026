import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import type { PipelineStatus as PipelineStatusType } from '@/types';
import { Brain, Search, FileCheck, Loader2, Check, AlertCircle } from 'lucide-react';

interface PipelineStatusProps {
  status: PipelineStatusType;
}

const stageConfig = [
  { key: 'understanding', label: 'Stage 1: Understanding', sublabel: 'Context & Job Description', icon: Search },
  { key: 'analysis', label: 'Stage 2: Analysis', sublabel: 'Assessment, Leadership, Scenario, Team', icon: Brain },
  { key: 'synthesis', label: 'Stage 3: Synthesis', sublabel: 'Decision Brief Generation', icon: FileCheck },
];

function StatusIcon({ agentStatus }: { agentStatus: 'pending' | 'running' | 'complete' | 'error' }) {
  if (agentStatus === 'running') return <Loader2 className="size-4 animate-spin text-primary" />;
  if (agentStatus === 'complete') return <Check className="size-4 text-green-400" />;
  if (agentStatus === 'error') return <AlertCircle className="size-4 text-red-400" />;
  return <div className="size-3 rounded-full border border-muted-foreground/40" />;
}

function getStageStatus(stageKey: string, pipelineStage: string) {
  const stages = ['idle', 'understanding', 'analysis', 'synthesis', 'complete'];
  const currentIdx = stages.indexOf(pipelineStage);
  const stageIdx = stages.indexOf(stageKey);
  if (pipelineStage === 'error') return 'error';
  if (stageIdx < currentIdx) return 'complete';
  if (stageIdx === currentIdx) return 'running';
  return 'pending';
}

function getAgentsForStage(stageKey: string, agents: PipelineStatusType['agents']) {
  const entries = Object.entries(agents);
  if (stageKey === 'understanding') return entries.filter(([k]) => k === 'contextAgent');
  if (stageKey === 'analysis') return entries.filter(([k]) => k.startsWith('assessment_') || k.startsWith('leadership_') || k.startsWith('scenario_') || k.startsWith('teamDynamics_'));
  if (stageKey === 'synthesis') return entries.filter(([k]) => k === 'decisionSynthesis');
  return [];
}

/** Auto-scrolling streaming text display */
function StreamingPreview({ text }: { text: string }) {
  const ref = useRef<HTMLPreElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.scrollTop = ref.current.scrollHeight;
    }
  }, [text]);

  return (
    <div className="mt-3 rounded-lg border border-primary/20 bg-black/40 overflow-hidden">
      <div className="px-3 py-1.5 border-b border-primary/20 flex items-center gap-2">
        <span className="size-1.5 rounded-full bg-primary animate-pulse" />
        <span className="text-[0.6rem] font-semibold text-primary/70 uppercase tracking-widest">
          Live AI Output
        </span>
      </div>
      <pre
        ref={ref}
        className="p-3 text-[0.65rem] text-green-400/80 font-mono leading-relaxed whitespace-pre-wrap break-all max-h-40 overflow-y-auto"
      >
        {text}
        <span className="animate-pulse text-primary">▊</span>
      </pre>
    </div>
  );
}

export function PipelineStatusView({ status }: PipelineStatusProps) {
  const synthesisAgent = status.agents.decisionSynthesis;
  const isStreaming =
    synthesisAgent?.status === 'running' && !!synthesisAgent?.streamingText;

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-semibold text-foreground">Analyzing Candidates</h2>
        <p className="text-muted-foreground">Running multi-agent intelligence pipeline…</p>
      </div>

      <div className="flex flex-col md:flex-row items-stretch gap-4 w-full max-w-4xl">
        {stageConfig.map((stage, i) => {
          const stageStatus = getStageStatus(stage.key, status.stage);
          const StageIcon = stage.icon;
          const stageAgents = getAgentsForStage(stage.key, status.agents);

          return (
            <div key={stage.key} className="flex items-center gap-4 flex-1">
              <div
                className={cn(
                  'flex flex-col items-center gap-3 p-5 rounded-xl border transition-all w-full',
                  stageStatus === 'running' && 'bg-primary/5 border-primary/30 shadow-lg shadow-blue-500/10',
                  stageStatus === 'complete' && 'bg-green-500/5 border-green-500/30',
                  stageStatus === 'error' && 'bg-red-500/5 border-red-500/30',
                  stageStatus === 'pending' && 'bg-card border-border'
                )}
              >
                <div
                  className={cn(
                    'flex items-center justify-center size-10 rounded-full',
                    stageStatus === 'running' && 'bg-primary/10',
                    stageStatus === 'complete' && 'bg-green-500/10',
                    stageStatus === 'error' && 'bg-red-500/10',
                    stageStatus === 'pending' && 'bg-muted'
                  )}
                >
                  <StageIcon
                    className={cn(
                      'size-5',
                      stageStatus === 'running' && 'text-primary',
                      stageStatus === 'complete' && 'text-green-400',
                      stageStatus === 'error' && 'text-red-400',
                      stageStatus === 'pending' && 'text-muted-foreground'
                    )}
                  />
                </div>
                <div className="text-center">
                  <div className="text-sm font-medium text-foreground">{stage.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{stage.sublabel}</div>
                </div>

                {/* Agent details */}
                {stageAgents.length > 0 && (
                  <div className="space-y-1.5 w-full mt-1">
                    {stageAgents.map(([key, agent]) => (
                      <div key={key} className="flex items-center gap-2 text-xs">
                        <StatusIcon agentStatus={agent.status} />
                        <span className="text-muted-foreground truncate">{agent.name}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Live streaming preview for synthesis stage */}
                {stage.key === 'synthesis' && isStreaming && synthesisAgent?.streamingText && (
                  <div className="w-full">
                    <StreamingPreview text={synthesisAgent.streamingText} />
                  </div>
                )}
              </div>

              {/* Connector */}
              {i < stageConfig.length - 1 && (
                <div
                  className={cn(
                    'hidden md:block w-6 h-px shrink-0',
                    stageStatus === 'complete' ? 'bg-green-500/50' : 'bg-border'
                  )}
                />
              )}
            </div>
          );
        })}
      </div>

      {status.stage === 'error' && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-400 text-sm max-w-md text-center">
          An error occurred during analysis. Please check your API key and try again.
        </div>
      )}
    </div>
  );
}
