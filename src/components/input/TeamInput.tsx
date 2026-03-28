import { useState, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import type { TeamMember, LeadershipArchetype } from '@/types';
import { X } from 'lucide-react';

interface TeamInputProps {
  team: TeamMember[];
  onAdd: (t: TeamMember) => void;
  onRemove: (id: string) => void;
}

const ARCHETYPES: LeadershipArchetype[] = ['Visionary', 'Operator', 'Diplomat', 'Disruptor', 'Stabilizer'];

const archetypeColors: Record<LeadershipArchetype, string> = {
  Visionary: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
  Operator: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  Diplomat: 'bg-green-500/10 text-green-400 border-green-500/30',
  Disruptor: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
  Stabilizer: 'bg-gray-500/10 text-gray-400 border-gray-500/30',
};

export function TeamInput({ team, onAdd, onRemove }: TeamInputProps) {
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [archetype, setArchetype] = useState<LeadershipArchetype>('Operator');
  const [strengths, setStrengths] = useState<string[]>([]);
  const [strengthInput, setStrengthInput] = useState('');

  const inputClasses = 'bg-card border-border text-foreground placeholder:text-muted-foreground/60';

  const handleStrengthKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && strengthInput.trim()) {
      e.preventDefault();
      setStrengths((prev) => [...prev, strengthInput.trim()]);
      setStrengthInput('');
    }
  };

  const handleSubmit = () => {
    if (!name.trim()) return;
    onAdd({
      id: crypto.randomUUID(),
      name: name.trim(),
      title: title.trim(),
      archetype,
      strengths,
      tenure: 0,
    });
    setName(''); setTitle(''); setArchetype('Operator'); setStrengths([]); setStrengthInput('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-1">Existing Team (Optional)</h2>
        <p className="text-muted-foreground text-sm">Add current team members to assess team dynamics and fit.</p>
      </div>

      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label className="text-card-foreground">Name</Label>
            <Input placeholder="e.g. John Chen" value={name} onChange={(e) => setName(e.target.value)} className={inputClasses} />
          </div>
          <div className="space-y-2">
            <Label className="text-card-foreground">Title</Label>
            <Input placeholder="e.g. CTO" value={title} onChange={(e) => setTitle(e.target.value)} className={inputClasses} />
          </div>
          <div className="space-y-2">
            <Label className="text-card-foreground">Archetype</Label>
            <Select value={archetype} onValueChange={(val) => setArchetype(val as LeadershipArchetype)}>
              <SelectTrigger className={`${inputClasses} w-full`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ARCHETYPES.map((a) => (
                  <SelectItem key={a} value={a}>{a}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-card-foreground">Strengths</Label>
          <Input
            placeholder="Type a strength and press Enter..."
            value={strengthInput}
            onChange={(e) => setStrengthInput(e.target.value)}
            onKeyDown={handleStrengthKey}
            className={inputClasses}
          />
          {strengths.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-1">
              {strengths.map((s, i) => (
                <Badge key={i} className="bg-primary/10 text-primary border border-primary/30 px-2.5 py-0.5 cursor-pointer hover:bg-primary/20 gap-1" onClick={() => setStrengths((p) => p.filter((_, j) => j !== i))}>
                  {s} <X className="size-3" />
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <Button onClick={handleSubmit} disabled={!name.trim()} className="bg-primary hover:bg-primary/90 text-primary-foreground">
            Add Team Member
          </Button>
        </div>
      </div>

      {/* Current Team */}
      {team.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">Current Team ({team.length})</h3>
          <div className="space-y-2">
            {team.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between bg-card border border-border rounded-lg px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-foreground font-medium text-sm">{m.name}</span>
                    <span className="text-muted-foreground text-xs">{m.title}</span>
                  </div>
                  <Badge className={`${archetypeColors[m.archetype]} border text-xs`}>
                    {m.archetype}
                  </Badge>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onRemove(m.id)}
                  className="text-muted-foreground hover:text-red-400 hover:bg-red-400/10"
                >
                  <X className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
