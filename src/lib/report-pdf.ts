import type { HistoryItem } from "./analysis-schema";

export async function downloadReport(item: HistoryItem) {
  const { jsPDF } = await import("jspdf");
  const a = item.analysis;
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 48;
  let y = 0;
  const ensure = (h: number) => {
    if (y + h > H - M) { doc.addPage(); y = M; }
  };
  doc.setFillColor(30, 27, 75);
  doc.rect(0, 0, W, 110, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold").setFontSize(22).text("AI Resume Analysis Report", M, 50);
  doc.setFont("helvetica", "normal").setFontSize(11);
  doc.text(`${a.candidateName || item.fileName} · Target role: ${item.targetRole}`, M, 74);
  doc.text(`Generated ${new Date(item.createdAt).toLocaleString()}`, M, 92);
  y = 140;
  doc.setTextColor(20, 20, 40);
  const heading = (t: string) => {
    ensure(36); y += 8;
    doc.setFont("helvetica", "bold").setFontSize(14).setTextColor(88, 60, 200).text(t, M, y);
    y += 18; doc.setTextColor(20, 20, 40);
  };
  const para = (t: string) => {
    doc.setFont("helvetica", "normal").setFontSize(10.5);
    for (const line of doc.splitTextToSize(t, W - M * 2) as string[]) { ensure(15); doc.text(line, M, y); y += 15; }
    y += 4;
  };
  const list = (items: string[]) => {
    if (!items.length) return para("None found.");
    for (const it of items) {
      doc.setFont("helvetica", "normal").setFontSize(10.5);
      const lines = doc.splitTextToSize(it, W - M * 2 - 14) as string[];
      lines.forEach((l, i) => { ensure(15); if (i === 0) doc.text("•", M, y); doc.text(l, M + 14, y); y += 15; });
    }
    y += 4;
  };
  heading("Scores");
  const s = a.scores;
  const rows: [string, number][] = [["Overall", s.overall], ["Skills", s.skills], ["Experience", s.experience], ["Education", s.education], ["Formatting", s.formatting], ["Job match (estimate)", a.jobMatch.percentage]];
  for (const [label, v] of rows) {
    ensure(20);
    doc.setFont("helvetica", "normal").setFontSize(10.5).text(label, M, y);
    doc.setFillColor(230, 228, 245).rect(M + 140, y - 8, 260, 9, "F");
    doc.setFillColor(99, 72, 220).rect(M + 140, y - 8, 2.6 * v, 9, "F");
    doc.text(`${v}/100`, M + 412, y);
    y += 20;
  }
  heading("Summary"); para(a.summary);
  heading("Technical skills"); para(a.technicalSkills.join(", ") || "None found.");
  heading("Soft skills"); para(a.softSkills.join(", ") || "None found.");
  heading("Experience"); list(a.experience);
  heading("Education"); list(a.education);
  heading("Projects"); list(a.projects);
  heading("Certifications"); list(a.certifications);
  heading("Job match: matching skills"); para(a.jobMatch.matchingSkills.join(", ") || "None");
  heading("Job match: missing skills"); para(a.jobMatch.missingSkills.join(", ") || "None");
  heading("Recommended improvements"); list(a.jobMatch.improvements);
  heading("Skills to improve"); list(a.skillsToImprove);
  heading("Resume tips"); list(a.improvementTips);
  heading("Formatting feedback"); list(a.formattingFeedback);
  heading("Grammar & spelling"); list(a.grammarIssues);
  heading("Suggested professional summary"); para(a.improvedSummary);
  heading("Keywords to include"); para(a.keywords.join(", "));
  heading("Recommended certifications"); list(a.recommendedCertifications);
  ensure(30); y += 10;
  doc.setFont("helvetica", "italic").setFontSize(9).setTextColor(110, 110, 130);
  para("The job match percentage is an AI estimate of how well the resume fits the role. It is not a hiring prediction.");
  doc.save(`resume-report-${(a.candidateName || "candidate").replace(/\s+/g, "-").toLowerCase()}.pdf`);
}
