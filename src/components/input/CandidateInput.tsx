import { useState, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import type { Candidate } from '@/types';
import { X, Loader2, UserPlus, Sparkles, Globe, FileText } from 'lucide-react';

interface CandidateInputProps {
  candidates: Candidate[];
  onAdd: (c: Candidate) => void;
  onRemove: (id: string) => void;
  onGenerateSynthetic: () => void;
}

export function CandidateInput({ candidates, onAdd, onRemove, onGenerateSynthetic }: CandidateInputProps) {
  // Structured form state
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [yearsExp, setYearsExp] = useState('');
  const [education, setEducation] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [bio, setBio] = useState('');

  // Paste tab state
  const [pasteText, setPasteText] = useState('');
  const [parsing, setParsing] = useState(false);

  // Web research state
  const [researchName, setResearchName] = useState('');
  const [researchCompany, setResearchCompany] = useState('');
  const [researching, setResearching] = useState(false);

  const inputClasses = 'bg-card border-border text-foreground placeholder:text-muted-foreground/60';

  const handleSkillKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && skillInput.trim()) {
      e.preventDefault();
      setSkills((prev) => [...prev, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const resetForm = () => {
    setName(''); setTitle(''); setCompany(''); setYearsExp('');
    setEducation(''); setSkills([]); setSkillInput(''); setBio('');
  };

  const handleStructuredSubmit = () => {
    if (!name.trim()) return;
    const candidate: Candidate = {
      id: crypto.randomUUID(),
      name: name.trim(),
      currentTitle: title.trim(),
      currentCompany: company.trim(),
      yearsExperience: parseInt(yearsExp) || 0,
      education: education.trim(),
      skills,
      leadershipIndicators: [],
      industryExposure: [],
      achievements: [],
      bio: bio.trim(),
      source: 'form',
    };
    onAdd(candidate);
    resetForm();
  };

  const handleParse = async () => {
    if (!pasteText.trim()) return;
    setParsing(true);
    try {
      const { runProfileIngestion } = await import('@/agents/profileIngestion');
      const candidate = await runProfileIngestion(pasteText, 'paste');
      onAdd(candidate);
      setPasteText('');
    } catch (err) {
      console.error('Parse failed:', err);
    } finally {
      setParsing(false);
    }
  };

  const handleResearch = async () => {
    if (!researchName.trim()) return;
    setResearching(true);
    try {
      const { runWebResearch } = await import('@/agents/webResearch');
      const candidate = await runWebResearch(researchName.trim(), researchCompany.trim());
      onAdd(candidate);
      setResearchName(''); setResearchCompany('');
    } catch (err) {
      console.error('Research failed:', err);
    } finally {
      setResearching(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-1">Add Candidates</h2>
        <p className="text-muted-foreground text-sm">Add candidates using any method below. You need at least 2.</p>
      </div>

      <Tabs defaultValue="form">
        <TabsList className="bg-card border border-border">
          <TabsTrigger value="form" className="gap-1.5 text-xs">
            <UserPlus className="size-3.5" /> Structured Form
          </TabsTrigger>
          <TabsTrigger value="paste" className="gap-1.5 text-xs">
            <FileText className="size-3.5" /> Paste Text
          </TabsTrigger>
          <TabsTrigger value="research" className="gap-1.5 text-xs">
            <Globe className="size-3.5" /> Web Research
          </TabsTrigger>
          <TabsTrigger value="synthetic" className="gap-1.5 text-xs">
            <Sparkles className="size-3.5" /> Generate Synthetic
          </TabsTrigger>
        </TabsList>

        {/* Structured Form Tab */}
        <TabsContent value="form" className="mt-4">
          <div className="bg-card border border-border rounded-lg p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-card-foreground">Full Name</Label>
                <Input placeholder="e.g. Jane Smith" value={name} onChange={(e) => setName(e.target.value)} className={inputClasses} />
              </div>
              <div className="space-y-2">
                <Label className="text-card-foreground">Current Title</Label>
                <Input placeholder="e.g. SVP of Operations" value={title} onChange={(e) => setTitle(e.target.value)} className={inputClasses} />
              </div>
              <div className="space-y-2">
                <Label className="text-card-foreground">Company</Label>
                <Input placeholder="e.g. Tesla" value={company} onChange={(e) => setCompany(e.target.value)} className={inputClasses} />
              </div>
              <div className="space-y-2">
                <Label className="text-card-foreground">Years Experience</Label>
                <Input type="number" placeholder="e.g. 15" value={yearsExp} onChange={(e) => setYearsExp(e.target.value)} className={inputClasses} />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-card-foreground">Education</Label>
              <Input placeholder="e.g. MBA, Stanford" value={education} onChange={(e) => setEducation(e.target.value)} className={inputClasses} />
            </div>
            <div className="space-y-2">
              <Label className="text-card-foreground">Skills</Label>
              <Input
                placeholder="Type a skill and press Enter..."
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={handleSkillKey}
                className={inputClasses}
              />
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-1">
                  {skills.map((s, i) => (
                    <Badge key={i} className="bg-primary/10 text-primary border border-primary/30 px-2.5 py-0.5 cursor-pointer hover:bg-primary/20 gap-1" onClick={() => setSkills((p) => p.filter((_, j) => j !== i))}>
                      {s} <X className="size-3" />
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label className="text-card-foreground">Bio / Summary</Label>
              <Textarea placeholder="Brief professional summary..." value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className={`${inputClasses} resize-none`} />
            </div>
            <div className="flex justify-end">
              <Button onClick={handleStructuredSubmit} disabled={!name.trim()} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Add Candidate
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Paste Text Tab */}
        <TabsContent value="paste" className="mt-4">
          <div className="bg-card border border-border rounded-lg p-6 space-y-4">
            <div className="space-y-2">
              <Label className="text-card-foreground">Paste LinkedIn profile, bio, or resume text</Label>
              <Textarea
                placeholder="Paste candidate information here. The AI will extract structured data..."
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                rows={8}
                className={`${inputClasses} resize-none`}
              />
            </div>
            <div className="flex justify-end">
              <Button onClick={handleParse} disabled={!pasteText.trim() || parsing} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
                {parsing && <Loader2 className="size-4 animate-spin" />}
                {parsing ? 'Parsing...' : 'Parse with AI'}
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Web Research Tab */}
        <TabsContent value="research" className="mt-4">
          <div className="bg-card border border-border rounded-lg p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-card-foreground">Candidate Name</Label>
                <Input placeholder="e.g. Satya Nadella" value={researchName} onChange={(e) => setResearchName(e.target.value)} className={inputClasses} />
              </div>
              <div className="space-y-2">
                <Label className="text-card-foreground">Company</Label>
                <Input placeholder="e.g. Microsoft" value={researchCompany} onChange={(e) => setResearchCompany(e.target.value)} className={inputClasses} />
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={handleResearch} disabled={!researchName.trim() || researching} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
                {researching && <Loader2 className="size-4 animate-spin" />}
                {researching ? 'Researching...' : 'Research'}
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Generate Synthetic Tab */}
        <TabsContent value="synthetic" className="mt-4">
          <div className="bg-card border border-border rounded-lg p-6 flex flex-col items-center justify-center py-12 gap-4">
            <Sparkles className="size-8 text-primary" />
            <p className="text-card-foreground text-center max-w-md">
              Load a set of realistic synthetic candidates for demonstration purposes. This will add pre-built candidate profiles to your evaluation.
            </p>
            <Button onClick={onGenerateSynthetic} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
              <Sparkles className="size-4" /> Load Synthetic Candidates
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {/* Current Candidates List */}
      {candidates.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">
            Added Candidates ({candidates.length})
          </h3>
          <div className="space-y-2">
            {candidates.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between bg-card border border-border rounded-lg px-4 py-3"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="text-foreground font-medium text-sm">{c.name}</span>
                  <span className="text-muted-foreground text-xs">
                    {c.currentTitle}{c.currentCompany ? ` at ${c.currentCompany}` : ''} — {c.source}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onRemove(c.id)}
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
