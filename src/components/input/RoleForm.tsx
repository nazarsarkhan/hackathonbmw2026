import { useState, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { BMW_ROLE_TEMPLATES } from '@/lib/roleTemplates';
import type { Role } from '@/types';
import { X, ChevronDown, ChevronUp, Wand2 } from 'lucide-react';

interface RoleFormProps {
  onSubmit: (role: Role) => void;
}

export function RoleForm({ onSubmit }: RoleFormProps) {
  const [title, setTitle] = useState('');
  const [businessUnit, setBusinessUnit] = useState('');
  const [strategicContext, setStrategicContext] = useState('');
  const [currentChallenges, setCurrentChallenges] = useState('');
  const [keyRequirements, setKeyRequirements] = useState<string[]>([]);
  const [reqInput, setReqInput] = useState('');
  const [showTemplates, setShowTemplates] = useState(false);

  const handleAddRequirement = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && reqInput.trim()) {
      e.preventDefault();
      setKeyRequirements((prev) => [...prev, reqInput.trim()]);
      setReqInput('');
    }
  };

  const applyTemplate = (templateRole: Role) => {
    setTitle(templateRole.title);
    setBusinessUnit(templateRole.businessUnit);
    setStrategicContext(templateRole.strategicContext);
    setCurrentChallenges(templateRole.currentChallenges);
    setKeyRequirements(templateRole.keyRequirements);
    setShowTemplates(false);
  };

  const handleSubmit = () => {
    if (!title.trim() || !businessUnit.trim()) return;
    onSubmit({
      title: title.trim(),
      businessUnit: businessUnit.trim(),
      strategicContext: strategicContext.trim(),
      currentChallenges: currentChallenges.trim(),
      keyRequirements,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-1">Define the Role</h2>
          <p className="text-muted-foreground text-sm">Describe the executive position you are hiring for.</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowTemplates((v) => !v)}
          className="gap-1.5 text-xs border-primary/30 text-primary hover:bg-primary/10 hover:text-primary self-start sm:shrink-0"
        >
          <Wand2 className="size-3.5" />
          BMW Templates
          {showTemplates ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
        </Button>
      </div>

      {/* Template picker */}
      {showTemplates && (
        <div className="bg-card border border-primary/20 rounded-xl p-4 space-y-2">
          <p className="text-xs text-muted-foreground mb-3">
            Pre-filled BMW executive role templates — click to load:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {BMW_ROLE_TEMPLATES.map((t) => (
              <button
                key={t.label}
                onClick={() => applyTemplate(t.role)}
                className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary/40 hover:bg-primary/5 transition-all text-left group"
              >
                <span className="text-xl shrink-0">{t.icon}</span>
                <span className="text-sm text-foreground group-hover:text-primary transition-colors leading-snug">
                  {t.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="title" className="text-card-foreground">Role Title</Label>
          <Input
            id="title"
            placeholder="e.g. VP of Engineering"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-card border-border text-foreground placeholder:text-muted-foreground/60"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="businessUnit" className="text-card-foreground">Business Unit</Label>
          <Input
            id="businessUnit"
            placeholder="e.g. Autonomous Driving Division"
            value={businessUnit}
            onChange={(e) => setBusinessUnit(e.target.value)}
            className="bg-card border-border text-foreground placeholder:text-muted-foreground/60"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="context" className="text-card-foreground">Strategic Context</Label>
        <Textarea
          id="context"
          placeholder="Describe the strategic situation, organizational goals, and what this leader needs to accomplish..."
          value={strategicContext}
          onChange={(e) => setStrategicContext(e.target.value)}
          rows={4}
          className="bg-card border-border text-foreground placeholder:text-muted-foreground/60 resize-none"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="challenges" className="text-card-foreground">Current Challenges</Label>
        <Textarea
          id="challenges"
          placeholder="What challenges does this role need to address? What keeps stakeholders up at night?"
          value={currentChallenges}
          onChange={(e) => setCurrentChallenges(e.target.value)}
          rows={3}
          className="bg-card border-border text-foreground placeholder:text-muted-foreground/60 resize-none"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="requirements" className="text-card-foreground">Key Requirements</Label>
        <Input
          id="requirements"
          placeholder="Type a requirement and press Enter..."
          value={reqInput}
          onChange={(e) => setReqInput(e.target.value)}
          onKeyDown={handleAddRequirement}
          className="bg-card border-border text-foreground placeholder:text-muted-foreground/60"
        />
        {keyRequirements.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {keyRequirements.map((req, i) => (
              <Badge
                key={i}
                className="bg-primary/10 text-primary border border-primary/30 px-3 py-1 cursor-pointer hover:bg-primary/20 gap-1.5"
                onClick={() => setKeyRequirements((prev) => prev.filter((_, idx) => idx !== i))}
              >
                {req} <X className="size-3" />
              </Badge>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end pt-2">
        <Button
          onClick={handleSubmit}
          disabled={!title.trim() || !businessUnit.trim()}
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-8"
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
