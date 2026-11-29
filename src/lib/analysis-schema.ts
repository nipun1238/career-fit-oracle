export type Analysis = {
  candidateName: string;
  headline: string;
  summary: string;
  scores: { overall: number; skills: number; experience: number; education: number; formatting: number };
  technicalSkills: string[];
  softSkills: string[];
  education: string[];
  experience: string[];
  projects: string[];
  certifications: string[];
  formattingFeedback: string[];
  grammarIssues: string[];
  missingSkills: string[];
  skillsToImprove: string[];
  improvementTips: string[];
  improvedSummary: string;
  keywords: string[];
  recommendedCertifications: string[];
  jobMatch: { percentage: number; matchingSkills: string[]; missingSkills: string[]; improvements: string[] };
};

export type HistoryItem = {
  id: string;
  createdAt: string;
  fileName: string;
  targetRole: string;
  analysis: Analysis;
};

const strArr = { type: "array", items: { type: "string" } } as const;
const num = { type: "integer", minimum: 0, maximum: 100 } as const;

export const analysisJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "candidateName", "headline", "summary", "scores", "technicalSkills", "softSkills", "education",
    "experience", "projects", "certifications", "formattingFeedback", "grammarIssues", "missingSkills",
    "skillsToImprove", "improvementTips", "improvedSummary", "keywords", "recommendedCertifications", "jobMatch",
  ],
  properties: {
    candidateName: { type: "string" },
    headline: { type: "string" },
    summary: { type: "string" },
    scores: {
      type: "object",
      additionalProperties: false,
      required: ["overall", "skills", "experience", "education", "formatting"],
      properties: { overall: num, skills: num, experience: num, education: num, formatting: num },
    },
    technicalSkills: strArr,
    softSkills: strArr,
    education: strArr,
    experience: strArr,
    projects: strArr,
    certifications: strArr,
    formattingFeedback: strArr,
    grammarIssues: strArr,
    missingSkills: strArr,
    skillsToImprove: strArr,
    improvementTips: strArr,
    improvedSummary: { type: "string" },
    keywords: strArr,
    recommendedCertifications: strArr,
    jobMatch: {
      type: "object",
      additionalProperties: false,
      required: ["percentage", "matchingSkills", "missingSkills", "improvements"],
      properties: { percentage: num, matchingSkills: strArr, missingSkills: strArr, improvements: strArr },
    },
  },
};
