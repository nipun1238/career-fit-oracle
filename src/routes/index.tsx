import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, FileSearch, FileText, Gauge, ShieldCheck, Sparkles, Target, Upload, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AI Resume Analyzer – Smart Career Assistant" },
      { name: "description", content: "Analyze your resume with AI: scores, skill gaps, job match and a downloadable PDF report." },
      { property: "og:title", content: "AI Resume Analyzer – Smart Career Assistant" },
      { property: "og:description", content: "Analyze your resume. Improve your skills. Get your dream job." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const features = [
  { icon: FileSearch, title: "Smart text extraction", text: "Upload PDF or DOCX and we read your resume instantly in your browser." },
  { icon: Gauge, title: "Resume score /100", text: "Overall, skills, experience, education and formatting scores." },
  { icon: Target, title: "Job match", text: "Paste a job description to see matching and missing skills." },
  { icon: Wand2, title: "AI rewrites", text: "Get a stronger professional summary and ATS keywords for your role." },
  { icon: BarChart3, title: "Dashboard", text: "Track every analysis with charts and see how you improve." },
  { icon: FileText, title: "PDF report", text: "Download a polished report to share with mentors or keep." },
];

const steps = [
  { n: "01", t: "Upload", d: "Drop your PDF or DOCX resume." },
  { n: "02", t: "Pick a role", d: "Tell us the job you want." },
  { n: "03", t: "Get insights", d: "Scores, gaps and rewrites in seconds." },
];

function Index() {
  return (
    <main>
      <section className="relative overflow-hidden bg-hero">
        <div className="mx-auto max-w-6xl px-4 pb-24 pt-20 text-center md:pt-28">
          <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-1.5 text-xs text-muted-foreground">
            <Sparkles className="size-3.5 text-primary-glow" /> Powered by the latest GPT model
          </span>
          <h1 className="animate-fade-up mx-auto mt-6 max-w-4xl text-5xl font-extrabold leading-[1.05] md:text-7xl" style={{ animationDelay: "80ms" }}>
            AI Resume <span className="text-gradient">Analyzer</span>
          </h1>
          <p className="animate-fade-up mx-auto mt-6 max-w-2xl text-lg text-muted-foreground md:text-xl" style={{ animationDelay: "160ms" }}>
            Analyze Your Resume. Improve Your Skills. Get Your Dream Job.
          </p>
          <div className="animate-fade-up mt-10 flex flex-wrap justify-center gap-3" style={{ animationDelay: "240ms" }}>
            <Button asChild size="lg" className="h-12 bg-gradient-primary px-7 text-base shadow-glow">
              <Link to="/analyze"><Upload className="size-5" /> Upload Resume</Link>
            </Button>
            <Button asChild size="lg" variant="secondary" className="h-12 px-7 text-base">
              <Link to="/dashboard">View dashboard <ArrowRight className="size-4" /></Link>
            </Button>
          </div>
          <p className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4" /> Your files stay in your browser. Delete your history anytime.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-6 md:grid-cols-[1fr_1.4fr] md:items-center">
          <div>
            <h2 className="text-3xl font-bold md:text-4xl">Your personal career assistant</h2>
            <p className="mt-4 text-muted-foreground">
              ResumeAI reads your resume like an experienced recruiter. It finds your strengths, spots what is missing for
              the job you want, and tells you exactly how to fix it — whether you are a student or a working professional.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="rounded-2xl border border-border bg-card/70 p-5">
                <div className="font-display text-sm font-bold text-primary-glow">{s.n}</div>
                <div className="mt-2 font-semibold">{s.t}</div>
                <div className="mt-1 text-sm text-muted-foreground">{s.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-24">
        <h2 className="text-center text-3xl font-bold md:text-4xl">Everything you need to stand out</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="group rounded-2xl border border-border bg-card/70 p-6 transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-glow">
              <span className="grid size-11 place-items-center rounded-xl bg-gradient-primary">
                <f.icon className="size-5 text-primary-foreground" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-14 text-center">
          <Button asChild size="lg" className="h-12 bg-gradient-primary px-7 text-base shadow-glow">
            <Link to="/analyze">Analyze my resume <ArrowRight className="size-4" /></Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
