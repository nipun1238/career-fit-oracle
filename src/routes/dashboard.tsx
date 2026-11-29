import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { BarChart3, Eye, FileText, Gauge, Target, Trash2, TrendingUp, Upload } from "lucide-react";
import { toast } from "sonner";
import type { HistoryItem } from "@/lib/analysis-schema";
import { clearHistory, deleteHistory, loadHistory } from "@/lib/history";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AnalysisResults, Chips, Panel } from "@/components/AnalysisResults";
import { Chart } from "@/components/LazyCharts";
import { scoreTone } from "@/components/ScoreRing";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard – AI Resume Analyzer" },
      { name: "description", content: "See all your resume analyses, average scores, skills and job match trends." },
      { property: "og:title", content: "Dashboard – AI Resume Analyzer" },
      { property: "og:description", content: "Track your resume improvement with charts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);

function Dashboard() {
  const [items, setItems] = useState<HistoryItem[] | null>(null);
  const [open, setOpen] = useState<HistoryItem | null>(null);
  useEffect(() => {
    const sync = () => setItems(loadHistory());
    sync();
    window.addEventListener("history-change", sync);
    return () => window.removeEventListener("history-change", sync);
  }, []);

  const stats = useMemo(() => {
    const list = items ?? [];
    const chron = [...list].reverse();
    const first = chron[0]?.analysis.scores.overall ?? 0;
    const last = chron.at(-1)?.analysis.scores.overall ?? 0;
    const skillCount = new Map<string, number>();
    const missing = new Map<string, number>();
    for (const h of list) {
      for (const s of h.analysis.technicalSkills) skillCount.set(s, (skillCount.get(s) ?? 0) + 1);
      for (const s of h.analysis.jobMatch.missingSkills) missing.set(s, (missing.get(s) ?? 0) + 1);
    }
    const top = (m: Map<string, number>) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k]) => k);
    return {
      total: list.length,
      avgScore: avg(list.map((h) => h.analysis.scores.overall)),
      avgMatch: avg(list.map((h) => h.analysis.jobMatch.percentage)),
      improvement: list.length > 1 ? last - first : 0,
      areas: [avg(list.map((h) => h.analysis.scores.skills)), avg(list.map((h) => h.analysis.scores.experience)), avg(list.map((h) => h.analysis.scores.education)), avg(list.map((h) => h.analysis.scores.formatting))],
      skillsMix: [avg(list.map((h) => h.analysis.technicalSkills.length)), avg(list.map((h) => h.analysis.softSkills.length)), avg(list.map((h) => h.analysis.jobMatch.matchingSkills.length)), avg(list.map((h) => h.analysis.jobMatch.missingSkills.length))],
      trend: chron.slice(-10),
      topSkills: top(skillCount),
      topMissing: top(missing),
    };
  }, [items]);

  if (items === null) return <main className="mx-auto min-h-[60vh] max-w-6xl px-4 py-12" />;

  return (
    <main className="bg-hero">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
          <div className="min-w-0">
            <h1 className="text-3xl font-bold md:text-4xl">Dashboard</h1>
            <p className="mt-2 text-muted-foreground">Your analysis history is saved only on this device.</p>
          </div>
          {items.length > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline"><Trash2 className="size-4" /> Delete all</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete all analyses?</AlertDialogTitle>
                  <AlertDialogDescription>This permanently removes every saved resume analysis from this device.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => { clearHistory(); toast.success("All data deleted"); }}>Delete all</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>

        {items.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-border bg-card/60 p-14 text-center">
            <BarChart3 className="mx-auto size-10 text-primary-glow" />
            <h2 className="mt-4 text-xl font-semibold">No analyses yet</h2>
            <p className="mt-1 text-muted-foreground">Analyze your first resume (or the sample) to fill your dashboard.</p>
            <Button asChild className="mt-6 bg-gradient-primary"><Link to="/analyze"><Upload className="size-4" /> Analyze a resume</Link></Button>
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat icon={<FileText className="size-5" />} label="Resumes analyzed" value={String(stats.total)} />
              <Stat icon={<Gauge className="size-5" />} label="Average score" value={`${stats.avgScore}`} />
              <Stat icon={<Target className="size-5" />} label="Avg. job match" value={`${stats.avgMatch}%`} />
              <Stat icon={<TrendingUp className="size-5" />} label="Score improvement" value={`${stats.improvement > 0 ? "+" : ""}${stats.improvement}`} hint="first → latest" />
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-3">
              <Panel title="Average by area" icon={<BarChart3 className="size-4" />} className="lg:col-span-2">
                <div className="h-64"><Chart kind="ScoresBarChart" labels={["Skills", "Experience", "Education", "Formatting"]} values={stats.areas} /></div>
              </Panel>
              <Panel title="Skills mix (avg.)" icon={<Target className="size-4" />}>
                <div className="h-64"><Chart kind="SkillsDoughnut" labels={["Technical", "Soft", "Matching", "Missing"]} values={stats.skillsMix} /></div>
              </Panel>
              <Panel title="Score over time" icon={<TrendingUp className="size-4" />} className="lg:col-span-2">
                <div className="h-64"><Chart kind="TrendBar" labels={stats.trend.map((h) => new Date(h.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }))} values={stats.trend.map((h) => h.analysis.scores.overall)} /></div>
              </Panel>
              <Panel title="Profile radar (avg.)" icon={<Gauge className="size-4" />}>
                <div className="h-64"><Chart kind="ScoresRadar" labels={["Skills", "Experience", "Education", "Formatting"]} values={stats.areas} /></div>
              </Panel>
              <Panel title="Your top skills" icon={<BarChart3 className="size-4" />}><Chips items={stats.topSkills} tone="good" /></Panel>
              <Panel title="Most common gaps" icon={<Target className="size-4" />} className="lg:col-span-2"><Chips items={stats.topMissing} tone="bad" /></Panel>
            </div>

            <h2 className="mt-10 text-xl font-semibold">History</h2>
            <div className="mt-4 space-y-3">
              {items.map((h) => (
                <div key={h.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border bg-card/70 p-4">
                  <div className={`font-display w-12 text-center text-2xl font-bold ${scoreTone(h.analysis.scores.overall)}`}>{h.analysis.scores.overall}</div>
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{h.analysis.candidateName || h.fileName}</div>
                    <div className="truncate text-xs text-muted-foreground">{h.targetRole} · {h.analysis.jobMatch.percentage}% match · {new Date(h.createdAt).toLocaleString()}</div>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" aria-label="View analysis" onClick={() => setOpen(h)}><Eye className="size-4" /></Button>
                    <Button variant="ghost" size="icon" aria-label="Delete analysis" onClick={() => { deleteHistory(h.id); toast.success("Analysis deleted"); }}><Trash2 className="size-4" /></Button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
          <DialogHeader><DialogTitle>Analysis details</DialogTitle></DialogHeader>
          {open && <AnalysisResults item={open} />}
        </DialogContent>
      </Dialog>
    </main>
  );
}

function Stat({ icon, label, value, hint }: { icon: React.ReactNode; label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card/70 p-5">
      <div className="flex items-center gap-2 text-sm text-muted-foreground"><span className="text-primary-glow">{icon}</span>{label}</div>
      <div className="mt-2 font-display text-3xl font-bold">{value}</div>
      {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}
