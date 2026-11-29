import { generateResponse, GatewayError, PaymentRequiredError, RateLimitError } from "@lovable.dev/ai-gateway";
import { analysisJsonSchema, type Analysis } from "./analysis-schema";

const INSTRUCTIONS = `You are a senior technical recruiter and career coach. Analyze the resume text the user provides.
Be specific, honest and constructive. Base every statement on the resume content; never invent experience.
Scores are 0-100 integers: overall reflects the whole resume for the target role; skills, experience, education and formatting score each area.
Extract education, experience (one line per role: title, company, dates, key impact), projects and certifications exactly as found (empty arrays if absent).
formattingFeedback: concrete notes on structure, length, sections and readability. grammarIssues: quote actual spelling/grammar problems with a fix; empty if none.
improvedSummary: a rewritten 3-4 sentence professional summary tailored to the target role.
keywords: ATS keywords for the target role. jobMatch compares the resume to the target role and job description (if provided) as an estimate.`;

export type AnalyzeResult = { ok: true; analysis: Analysis } | { ok: false; error: string };

export async function runAnalysis(input: { resumeText: string; targetRole: string; jobDescription: string }): Promise<AnalyzeResult> {
  try {
    const res = await generateResponse({
      model: "openai/gpt-6.1-terra",
      instructions: INSTRUCTIONS,
      input: `TARGET ROLE: ${input.targetRole}\n\nJOB DESCRIPTION:\n${input.jobDescription || "(not provided — use typical requirements for the target role)"}\n\nRESUME:\n${input.resumeText}`,
      text: { format: { type: "json_schema", name: "resume_analysis", schema: analysisJsonSchema, strict: true } },
    });
    let text = "";
    for (const item of res.output ?? []) {
      if (item.type === "message") {
        for (const c of item.content) if (c.type === "output_text") text += c.text;
      }
    }
    if (!text) return { ok: false, error: "The AI returned no result. Please try again." };
    return { ok: true, analysis: JSON.parse(text) as Analysis };
  } catch (e) {
    console.error("analysis failed", e);
    if (e instanceof PaymentRequiredError) return { ok: false, error: "AI credits are used up. Add credits to continue." };
    if (e instanceof RateLimitError) return { ok: false, error: "Too many requests right now. Wait a moment and try again." };
    if (e instanceof GatewayError) return { ok: false, error: "The AI service could not finish the analysis. Please try again." };
    return { ok: false, error: "Something went wrong while analyzing. Please try again." };
  }
}
