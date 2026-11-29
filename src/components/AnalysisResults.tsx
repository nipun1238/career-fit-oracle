import { useState, type ReactNode } from "react";
import {
  Award, BookOpen, Briefcase, CheckCircle2, Copy, Download, FileText, FolderGit2, GraduationCap,
  Info, Lightbulb, Sparkles, SpellCheck, Target, TrendingUp, XCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { HistoryItem } from "@/lib/analysis-schema";
import { downloadReport } from "@/lib/report-pdf";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScoreBar, ScoreRing } from "./ScoreRing";
import { Chart } from "./LazyCharts";

export function Panel({ title, icon, children, className = "" }: { title: string; icon: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-border bg-card/70 p-5 ${className}`}>
      <h3 className="mb-3 flex items-center gap-2 text-base font-semibold">
        <span className="text-primary-glow">{icon}</span>
        {title}
      </h3>
      {children}
    </section>
  );
}

export function Chips({ items, tone = "default" }: { items: string[]; tone?: "default" | "good" | "bad" }) {
  if (!items.length) return <p className="text-sm text-muted-foreground">None found.</p>;
  const cls = tone === "good" ? "border-success/40 bg-success/10 text-success" : tone === "bad" ? "border-destructive/40 bg-destructive/10 text-destructive" : "border-border bg-secondary text-secondary-foreground";
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((s) => (
        <span key={s} className={`rounded-full border px-3 py-1 text-xs font-medium ${cls}`}>{s}</span>
      ))}
    </div>
  );
}

function List({ items, icon }: { items: string[]; icon?: ReactNode }) {
  if (!items.length) return <p className="text-sm text-muted-foreground">None found.</p>;
  return (
    <ul className="space-y-2 text-sm">
      {items.map((s, i) => (
        <li key={i} className="flex gap-2">
          <span className="mt-0.5 shrink-0 text-primary-glow">{icon ?? "•"}</span>
          <span className="min-w-0">{s}</span>
        </li>
      ))}
    </ul>
  );
}

export function AnalysisResults({ item }: { item: HistoryItem }) {
  const a = item.analysis;
  const s = a.scores;
  const [downloading, setDownloading] = useState(false);

  return (
    <div className="animate-fade-up space-y-6">
      <div className="grid gap-6 rounded-3xl border border-border bg-card/70 p-6 shadow-glow md:grid-cols-[auto_minmax(0,1fr)] md:p-8">
        <ScoreRing value={s.overall} label="Overall resume score" size={170} />
        <div className="min-w-0 space-y-4">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <div className="min-w-0">
              <h2 className="truncate text-2xl font-bold">{a.candidateName || item.fileName}</h2>
              <p className="text-sm text-muted-foreground">{a.headline} · Target: {item.targetRole}</p>
            </div>
            <Button
              disabled={downloading}
              onClick={async () => {
                setDownloading(true);
                try { await downloadReport(item); } catch { toast.error("Could not create the PDF report."); }
                setDownloading(false);
              }}
              className="bg-gradient-primary"
            >
              <Download className="size-4" /> {downloading ? "Preparing…" : "PDF report"}
            </Button>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">{a.summary}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <ScoreBar label="Skills" value={s.skills} />
            <ScoreBar label="Experience" value={s.experience} />
            <ScoreBar label="Education" value={s.education} />
            <ScoreBar label="Formatting" value={s.formatting} />
          </div>
        </div>
      </div>

      <Tabs defaultValue="analysis">
        <TabsList className="flex h-auto flex-wrap">
          <TabsTrigger value="analysis">Analysis</TabsTrigger>
          <TabsTrigger value="match">Job match</TabsTrigger>
          <TabsTrigger value="suggestions">AI suggestions</TabsTrigger>
          <TabsTrigger value="charts">Charts</TabsTrigger>
        </TabsList>

        <TabsContent value="analysis" className="mt-4 grid gap-4 md:grid-cols-2">
          <Panel title="Technical skills" icon={<Sparkles className="size-4" />}><Chips items={a.technicalSkills} /></Panel>
          <Panel title="Soft skills" icon={<Sparkles className="size-4" />}><Chips items={a.softSkills} /></Panel>
          <Panel title="Work experience" icon={<Briefcase className="size-4" />}><List items={a.experience} /></Panel>
          <Panel title="Education" icon={<GraduationCap className="size-4" />}><List items={a.education} /></Panel>
          <Panel title="Projects" icon={<FolderGit2 className="size-4" />}><List items={a.projects} /></Panel>
          <Panel title="Certifications" icon={<Award className="size-4" />}><List items={a.certifications} /></Panel>
          <Panel title="Formatting" icon={<FileText className="size-4" />}><List items={a.formattingFeedback} /></Panel>
          <Panel title="Grammar & spelling" icon={<SpellCheck className="size-4" />}><List items={a.grammarIssues} /></Panel>
        </TabsContent>

        <TabsContent value="match" className="mt-4 space-y-4">
          <div className="grid gap-4 md:grid-cols-[auto_minmax(0,1fr)]">
            <Panel title="Match estimate" icon={<Target className="size-4" />}>
              <ScoreRing value={a.jobMatch.percentage} label={item.targetRole} />
            </Panel>
            <div className="grid gap-4">
              <Panel title="Matching skills" icon={<CheckCircle2 className="size-4" />}><Chips items={a.jobMatch.matchingSkills} tone="good" /></Panel>
              <Panel title="Missing skills" icon={<XCircle className="size-4" />}><Chips items={a.jobMatch.missingSkills} tone="bad" /></Panel>
            </div>
          </div>
          <Panel title="Recommended improvements" icon={<TrendingUp className="size-4" />}><List items={a.jobMatch.improvements} /></Panel>
          <p className="flex items-start gap-2 rounded-xl border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0" />
            The match percentage is an AI estimate of how well your resume fits this role. It is not a hiring prediction.
          </p>
        </TabsContent>

        <TabsContent value="suggestions" className="mt-4 grid gap-4 md:grid-cols-2">
          <Panel title="Better professional summary" icon={<Sparkles className="size-4" />} className="md:col-span-2">
            <p className="text-sm leading-relaxed">{a.improvedSummary}</p>
            <Button
              variant="secondary" size="sm" className="mt-3"
              onClick={() => { void navigator.clipboard.writeText(a.improvedSummary); toast.success("Summary copied"); }}
            >
              <Copy className="size-4" /> Copy
            </Button>
          </Panel>
          <Panel title="Missing skills" icon={<XCircle className="size-4" />}><Chips items={a.missingSkills} tone="bad" /></Panel>
          <Panel title="Skills to improve" icon={<TrendingUp className="size-4" />}><Chips items={a.skillsToImprove} /></Panel>
          <Panel title="Resume improvement tips" icon={<Lightbulb className="size-4" />}><List items={a.improvementTips} /></Panel>
          <Panel title="Keywords for this job" icon={<Target className="size-4" />}><Chips items={a.keywords} /></Panel>
          <Panel title="Recommended certifications" icon={<BookOpen className="size-4" />} className="md:col-span-2"><List items={a.recommendedCertifications} /></Panel>
        </TabsContent>

        <TabsContent value="charts" className="mt-4 grid gap-4 md:grid-cols-2">
          <Panel title="Score breakdown" icon={<TrendingUp className="size-4" />}>
            <div className="h-64"><Chart kind="ScoresBarChart" labels={["Overall", "Skills", "Experience", "Education", "Format"]} values={[s.overall, s.skills, s.experience, s.education, s.formatting]} /></div>
          </Panel>
          <Panel title="Skills mix" icon={<Sparkles className="size-4" />}>
            <div className="h-64"><Chart kind="SkillsDoughnut" labels={["Technical", "Soft", "Matching", "Missing"]} values={[a.technicalSkills.length, a.softSkills.length, a.jobMatch.matchingSkills.length, a.jobMatch.missingSkills.length]} /></div>
          </Panel>
        </TabsContent>
      </Tabs>
    </div>
  );
}
