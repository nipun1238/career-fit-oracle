import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { runAnalysis } from "./analyze.server";

export const analyzeResume = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        resumeText: z.string().trim().min(80, "Resume text is too short to analyze.").max(40000),
        targetRole: z.string().trim().min(2, "Enter a target job role.").max(120),
        jobDescription: z.string().max(8000),
      })
      .parse(d),
  )
  .handler(async ({ data }) => runAnalysis(data));
