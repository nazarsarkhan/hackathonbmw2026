import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { RoleForm } from './RoleForm';
import { CandidateInput } from './CandidateInput';
import { TeamInput } from './TeamInput';
import type { Role, Candidate, TeamMember } from '@/types';
import { Check, ChevronLeft } from 'lucide-react';

interface InputWizardProps {
  step: number;
  onStepChange: (step: number) => void;
  role: Role | null;
  candidates: Candidate[];
  team: TeamMember[];
  onRoleSubmit: (role: Role) => void;
  onCandidateAdd: (c: Candidate) => void;
  onCandidateRemove: (id: string) => void;
  onGenerateSynthetic: () => void;
  onTeamAdd: (t: TeamMember) => void;
  onTeamRemove: (id: string) => void;
  onRunAnalysis: () => void;
}

const STEPS = [
  { label: 'Define Role', number: 1 },
  { label: 'Add Candidates', number: 2 },
  { label: 'Team Context', number: 3 },
];

export function InputWizard({
  step,
  onStepChange,
  role: _role,
  candidates,
  team,
  onRoleSubmit,
  onCandidateAdd,
  onCandidateRemove,
  onGenerateSynthetic,
  onTeamAdd,
  onTeamRemove,
  onRunAnalysis,
}: InputWizardProps) {
  return (
    <div className="space-y-8">
      {/* Step Indicators */}
      <div className="flex items-center justify-center gap-1 sm:gap-2 flex-wrap">
        {STEPS.map((s, i) => {
          const isComplete = step > s.number;
          const isCurrent = step === s.number;
          return (
            <div key={s.number} className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={() => {
                  if (isComplete) onStepChange(s.number);
                }}
                className={cn(
                  'flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors',
                  isCurrent && 'bg-primary/15 text-primary border border-primary/30',
                  isComplete && 'bg-green-500/10 text-green-400 border border-green-500/30 cursor-pointer hover:bg-green-500/15',
                  !isCurrent && !isComplete && 'bg-card text-muted-foreground border border-border'
                )}
              >
                <span
                  className={cn(
                    'flex items-center justify-center size-5 sm:size-6 rounded-full text-xs font-bold shrink-0',
                    isCurrent && 'bg-primary text-primary-foreground',
                    isComplete && 'bg-green-500 text-white',
                    !isCurrent && !isComplete && 'bg-muted text-muted-foreground'
                  )}
                >
                  {isComplete ? <Check className="size-3" /> : s.number}
                </span>
                <span className="hidden sm:inline">{s.label}</span>
              </button>
              {i < STEPS.length - 1 && (
                <div className={cn('w-4 sm:w-8 h-px shrink-0', isComplete ? 'bg-green-500/50' : 'bg-border')} />
              )}
            </div>
          );
        })}
      </div>

      {/* Step Content */}
      <div className="bg-card/50 border border-border rounded-xl p-4 sm:p-6 md:p-8">
        {step === 1 && (
          <RoleForm
            onSubmit={(r) => {
              onRoleSubmit(r);
              onStepChange(2);
            }}
          />
        )}

        {step === 2 && (
          <>
            <CandidateInput
              candidates={candidates}
              onAdd={onCandidateAdd}
              onRemove={onCandidateRemove}
              onGenerateSynthetic={onGenerateSynthetic}
            />
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
              <Button
                variant="ghost"
                onClick={() => onStepChange(1)}
                className="text-muted-foreground hover:text-foreground gap-1.5"
              >
                <ChevronLeft className="size-4" /> Back
              </Button>
              <Button
                onClick={() => onStepChange(3)}
                disabled={candidates.length < 2}
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-8"
              >
                Continue
              </Button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <TeamInput team={team} onAdd={onTeamAdd} onRemove={onTeamRemove} />
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
              <Button
                variant="ghost"
                onClick={() => onStepChange(2)}
                className="text-muted-foreground hover:text-foreground gap-1.5"
              >
                <ChevronLeft className="size-4" /> Back
              </Button>
              <Button
                onClick={onRunAnalysis}
                disabled={candidates.length < 2}
                className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 text-primary-foreground px-8 gap-2 shadow-lg shadow-blue-500/20"
              >
                Run Analysis
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
