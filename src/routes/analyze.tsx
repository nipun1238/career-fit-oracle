import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { AlertCircle, FileText, FlaskConical, Loader2, Sparkles, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { analyzeResume } from "@/lib/analyze.functions";
import { extractResumeText } from "@/lib/extract-text";
import { addHistory } from "@/lib/history";
import type { HistoryItem } from "@/lib/analysis-schema";
import { SAMPLE_JD, SAMPLE_RESUME, SAMPLE_ROLE } from "@/lib/sample-resume";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AnalysisResults } from "@/components/AnalysisResults";

export const Route = createFileRoute("/analyze")({
  head: () => ({
    meta: [
      { title: "Analyze your resume – AI Resume Analyzer" },
      { name: "description", content: "Upload a PDF or DOCX resume, choose a target role and get an instant AI analysis." },
      { property: "og:title", content: "Analyze your resume – AI Resume Analyzer" },
      { property: "og:description", content: "Upload a resume and get AI scores, skill gaps and job match." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AnalyzePage,
});

const loadingSteps = ["Reading your resume…", "Identifying skills…", "Comparing with the job…", "Writing suggestions…"];

function AnalyzePage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [text, setText] = useState("");
  const [role, setRole] = useState("");
  const [jd, setJd] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [result, setResult] = useState<HistoryItem | null>(null);
  const [step, setStep] = useState(0);

  const analyze = useServerFn(analyzeResume);
  const mutation = useMutation({
    mutationFn: analyze,
    onSuccess: (res) => {
      if (!res.ok) { setError(res.error); return; }
      const item: HistoryItem = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), fileName: fileName || "Resume", targetRole: role.trim(), analysis: res.analysis };
      addHistory(item);
      setResult(item);
      toast.success("Analysis complete");
      setTimeout(() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth" }), 50);
    },
    onError: (e) => setError(e instanceof Error && e.message.includes("too short") ? "Resume text is too short to analyze." : "Could not analyze the resume. Check your details and try again."),
  });

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError(""); setExtracting(true); setResult(null);
    try {
      const t = await extractResumeText(file);
      if (t.length < 80) throw new Error("We couldn't read text from this file. If it's a scanned image, try a text-based PDF or DOCX.");
      setText(t); setFileName(file.name);
      toast.success("Resume text extracted");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read this file.");
    } finally {
      setExtracting(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function loadSample() {
    setText(SAMPLE_RESUME); setFileName("sample-resume-priya-sharma.pdf"); setRole(SAMPLE_ROLE); setJd(SAMPLE_JD); setError(""); setResult(null);
  }
  function removeResume() {
    setText(""); setFileName(""); setResult(null); setError("");
    toast("Resume removed from this page");
  }
  function run() {
    setError("");
    if (!text) return setError("Upload a resume first.");
    if (role.trim().length < 2) return setError("Enter your target job role.");
    setStep(0);
    const iv = setInterval(() => setStep((s) => Math.min(s + 1, loadingSteps.length - 1)), 3500);
    mutation.mutate({ data: { resumeText: text, targetRole: role, jobDescription: jd } }, { onSettled: () => clearInterval(iv) });
  }

  const words = text ? text.split(/\s+/).length : 0;

  return (
    <main className="bg-hero">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="text-3xl font-bold md:text-4xl">Analyze your resume</h1>
        <p className="mt-2 text-muted-foreground">Upload a PDF or DOCX, tell us your target role, and let AI do the rest.</p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="space-y-4">
            {!text ? (
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setDragOver(false); void handleFile(e.dataTransfer.files[0]); }}
                className={`flex w-full flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed p-12 text-center transition-colors ${dragOver ? "border-primary bg-primary/10" : "border-border bg-card/60 hover:border-primary/60"}`}
              >
                {extracting ? <Loader2 className="size-10 animate-spin text-primary-glow" /> : <span className="grid size-16 place-items-center rounded-2xl bg-gradient-primary shadow-glow"><Upload className="size-7 text-primary-foreground" /></span>}
                <span className="text-lg font-semibold">{extracting ? "Reading your resume…" : "Drop your resume here or click to upload"}</span>
                <span className="text-sm text-muted-foreground">PDF or DOCX · up to 10 MB</span>
              </button>
            ) : (
              <div className="rounded-3xl border border-border bg-card/70 p-5">
                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-xl bg-secondary"><FileText className="size-5 text-primary-glow" /></span>
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{fileName}</div>
                    <div className="text-xs text-muted-foreground">{words} words · {text.length} characters extracted</div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={removeResume} aria-label="Remove resume"><Trash2 className="size-4" /></Button>
                </div>
                <details className="mt-4">
                  <summary className="cursor-pointer text-sm text-muted-foreground">Preview extracted text</summary>
                  <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap rounded-xl bg-muted/50 p-4 text-xs leading-relaxed">{text}</pre>
                </details>
              </div>
            )}
            <input ref={inputRef} type="file" accept=".pdf,.docx" className="hidden" onChange={(e) => void handleFile(e.target.files?.[0])} />
            <Button variant="outline" onClick={loadSample} className="w-full"><FlaskConical className="size-4" /> Try with sample demo resume</Button>
          </div>

          <div className="space-y-4 rounded-3xl border border-border bg-card/70 p-6">
            <div className="space-y-2">
              <Label htmlFor="role">Target job role</Label>
              <Input id="role" placeholder="e.g. Frontend Developer, Data Analyst" value={role} onChange={(e) => setRole(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="jd">Job description <span className="text-muted-foreground">(optional, for better job match)</span></Label>
              <Textarea id="jd" rows={7} placeholder="Paste the job posting here…" value={jd} onChange={(e) => setJd(e.target.value)} />
            </div>
            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
                <AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
              </div>
            )}
            <Button onClick={run} disabled={mutation.isPending || extracting} size="lg" className="h-12 w-full bg-gradient-primary text-base shadow-glow">
              {mutation.isPending ? <><Loader2 className="size-5 animate-spin" /> {loadingSteps[step]}</> : <><Sparkles className="size-5" /> Analyze resume</>}
            </Button>
          </div>
        </div>

        {mutation.isPending && (
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[0, 1, 2].map((i) => <div key={i} className="h-40 animate-pulse rounded-2xl bg-card/70" />)}
          </div>
        )}
        <div id="results" className="mt-10 scroll-mt-20">{result && !mutation.isPending && <AnalysisResults item={result} />}</div>
      </div>
    </main>
  );
}
