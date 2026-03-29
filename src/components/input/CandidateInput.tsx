import { useState, useRef, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import type { Candidate } from '@/types';
import { X, Loader2, UserPlus, Sparkles, Globe, FileText, Building2, Upload, Link2 } from 'lucide-react';

interface CandidateInputProps {
  candidates: Candidate[];
  onAdd: (c: Candidate) => void;
  onRemove: (id: string) => void;
  onGenerateSynthetic: () => void;
}

const readFileAsText = (file: File): Promise<string> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve((e.target?.result as string) ?? '');
    reader.readAsText(file);
  });
};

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
  const [isInternal, setIsInternal] = useState(false);

  // Paste tab state
  const [pasteText, setPasteText] = useState('');
  const [parsing, setParsing] = useState(false);

  // CV Upload tab state
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvParsing, setCvParsing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // LinkedIn tab state
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [linkedinSearching, setLinkedinSearching] = useState(false);
  const [linkedinError, setLinkedinError] = useState('');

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
    setIsInternal(false);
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
      isInternal,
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

  // CV Upload handlers
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setCvFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type === 'application/pdf') {
      setCvFile(file);
    }
  };

  const handleCvParse = async () => {
    if (!cvFile) return;
    setCvParsing(true);
    try {
      const text = await readFileAsText(cvFile);
      const { runProfileIngestion } = await import('@/agents/profileIngestion');
      const candidate = await runProfileIngestion(text, 'pdf');
      onAdd(candidate);
      setCvFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      console.error('CV parse failed:', err);
    } finally {
      setCvParsing(false);
    }
  };

  // LinkedIn handlers
  const handleLinkedinParse = async () => {
    setLinkedinError('');
    const slug = linkedinUrl.match(/linkedin\.com\/in\/([^/?]+)/)?.[1];
    if (!slug) {
      setLinkedinError('Please enter a valid LinkedIn profile URL (linkedin.com/in/...)');
      return;
    }
    // Convert slug to name: remove hyphens/underscores, title-case
    const rawName = slug.replace(/[-_]/g, ' ').replace(/[0-9]+/g, '').trim();
    const candidateName = rawName
      .split(' ')
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ') || 'Unknown Candidate';

    setLinkedinSearching(true);
    try {
      const { runWebResearch } = await import('@/agents/webResearch');
      const candidate = await runWebResearch(candidateName, '');
      onAdd({ ...candidate, source: 'web-research' });
      setLinkedinUrl('');
    } catch (err) {
      console.error('LinkedIn parse failed:', err);
    } finally {
      setLinkedinSearching(false);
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
        {/* Horizontally scrollable on mobile */}
        <div className="overflow-x-auto pb-px -mx-3 px-3 sm:mx-0 sm:px-0">
          <TabsList className="bg-card border border-border gap-0.5 min-w-max">
            <TabsTrigger value="form" className="gap-1.5 text-xs px-2 sm:px-3">
              <UserPlus className="size-3.5 shrink-0" /> <span className="hidden sm:inline">Structured Form</span>
            </TabsTrigger>
            <TabsTrigger value="paste" className="gap-1.5 text-xs px-2 sm:px-3">
              <FileText className="size-3.5 shrink-0" /> <span className="hidden sm:inline">Paste Text</span>
            </TabsTrigger>
            <TabsTrigger value="cv" className="gap-1.5 text-xs px-2 sm:px-3">
              <Upload className="size-3.5 shrink-0" /> <span className="hidden sm:inline">CV Upload</span>
            </TabsTrigger>
            <TabsTrigger value="linkedin" className="gap-1.5 text-xs px-2 sm:px-3">
              <Link2 className="size-3.5 shrink-0" /> <span className="hidden sm:inline">LinkedIn</span>
            </TabsTrigger>
            <TabsTrigger value="research" className="gap-1.5 text-xs px-2 sm:px-3">
              <Globe className="size-3.5 shrink-0" /> <span className="hidden sm:inline">Web Research</span>
            </TabsTrigger>
            <TabsTrigger value="synthetic" className="gap-1.5 text-xs px-2 sm:px-3">
              <Sparkles className="size-3.5 shrink-0" /> <span className="hidden sm:inline">Synthetic</span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Structured Form Tab */}
        <TabsContent value="form" className="mt-4">
          <div className="bg-card border border-border rounded-lg p-4 sm:p-6 space-y-4">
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
            {/* Internal / External toggle */}
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <Switch
                  id="internal-toggle"
                  checked={isInternal}
                  onCheckedChange={setIsInternal}
                />
                <Label htmlFor="internal-toggle" className="text-card-foreground flex items-center gap-1.5 cursor-pointer">
                  <Building2 className="size-3.5 text-blue-400" />
                  Internal BMW candidate
                </Label>
              </div>
              {isInternal && (
                <p className="text-xs text-blue-400/80 bg-blue-500/8 border border-blue-500/20 rounded-md px-3 py-2">
                  Internal candidates are evaluated with tenure and cultural familiarity advantages
                </p>
              )}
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
          <div className="bg-card border border-border rounded-lg p-4 sm:p-6 space-y-4">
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

        {/* CV Upload Tab */}
        <TabsContent value="cv" className="mt-4">
          <div className="bg-card border border-border rounded-lg p-4 sm:p-6 space-y-4">
            <div className="space-y-2">
              <Label className="text-card-foreground">Upload CV / Resume</Label>
              <div
                className="border-2 border-dashed border-border rounded-lg p-5 sm:p-8 text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
              >
                <Upload className="size-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-foreground font-medium">Drop PDF here or click to browse</p>
                <p className="text-xs text-muted-foreground mt-1">PDF files only · Max 10MB</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={handleFileSelect}
              />
            </div>
            {cvFile && (
              <div className="flex items-center justify-between bg-muted/40 border border-border rounded-lg px-4 py-3">
                <div className="flex items-center gap-2">
                  <FileText className="size-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-foreground font-medium">{cvFile.name}</p>
                    <p className="text-xs text-muted-foreground">{(cvFile.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
                <button
                  onClick={() => { setCvFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="size-4" />
                </button>
              </div>
            )}
            <div className="flex justify-end">
              <Button
                onClick={handleCvParse}
                disabled={!cvFile || cvParsing}
                className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
              >
                {cvParsing && <Loader2 className="size-4 animate-spin" />}
                {cvParsing ? 'Extracting & parsing CV...' : 'Parse CV'}
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* LinkedIn Tab */}
        <TabsContent value="linkedin" className="mt-4">
          <div className="bg-card border border-border rounded-lg p-4 sm:p-6 space-y-4">
            <div className="space-y-2">
              <Label className="text-card-foreground">LinkedIn Profile URL</Label>
              <Input
                placeholder="https://www.linkedin.com/in/firstname-lastname/"
                value={linkedinUrl}
                onChange={(e) => { setLinkedinUrl(e.target.value); setLinkedinError(''); }}
                className={inputClasses}
              />
              {linkedinError && (
                <p className="text-xs text-red-400">{linkedinError}</p>
              )}
              <p className="text-xs text-muted-foreground">
                Paste any LinkedIn profile URL. We'll search for public information about this person.
              </p>
            </div>
            <div className="flex justify-end">
              <Button
                onClick={handleLinkedinParse}
                disabled={!linkedinUrl.trim() || linkedinSearching}
                className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
              >
                {linkedinSearching && <Loader2 className="size-4 animate-spin" />}
                {linkedinSearching ? 'Searching LinkedIn profile...' : 'Parse Profile'}
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Web Research Tab */}
        <TabsContent value="research" className="mt-4">
          <div className="bg-card border border-border rounded-lg p-4 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
          <div className="bg-card border border-border rounded-lg p-4 sm:p-6 flex flex-col items-center justify-center py-8 sm:py-12 gap-4">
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
                  <div className="flex items-center gap-2">
                    <span className="text-foreground font-medium text-sm">{c.name}</span>
                    {c.isInternal ? (
                      <Badge className="text-[0.6rem] border bg-blue-500/10 text-blue-400 border-blue-500/30 px-1.5 py-0">Internal</Badge>
                    ) : (
                      <Badge className="text-[0.6rem] border bg-muted text-muted-foreground border-border px-1.5 py-0">External</Badge>
                    )}
                  </div>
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
