import { z } from "zod";

import type { CompanyDossier } from "@/types";

export const dossierSchema = z.object({
  companyOverview: z.string(),
  techStack: z.array(z.string()),
  culture: z.array(z.string()),
  whyThisRole: z.string(),
  yourEdge: z.array(z.string()),
  gapsToAddress: z.array(z.string()),
  smartQuestions: z.array(z.string()),
  interviewPrep: z.array(z.string()),
  // Printed as links, so nothing but a web address is accepted
  sources: z.array(z.url({ protocol: /^https?$/ })),
}) satisfies z.ZodType<CompanyDossier>;

/** The saved dossier, or null when there is none that can be shown */
export function parseDossier(value: unknown): CompanyDossier | null {
  const parsed = dossierSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}
