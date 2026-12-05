import { z } from "zod";

export const RiskLevelSchema = z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]);
export type RiskLevel = z.infer<typeof RiskLevelSchema>;

export const AnalysisResultSchema = z.object({
  riskScore: z.number().int().min(0).max(100),
  riskLevel: RiskLevelSchema,
  verdictHeadline: z.string().min(1).max(160),
  category: z.string().min(1).max(100),
  explanation: z.string().min(1).max(800),
  suspiciousPhrases: z.array(z.string().max(240)).max(10),
  indicators: z.array(z.string().max(240)).max(10),
  manipulationTactics: z.array(z.string().max(100)).max(8),
  recommendedActions: z.array(z.string().max(260)).min(1).max(8),
  uncertaintyNote: z.string().min(1).max(320),
  analysisMode: z.enum(["gemini", "heuristic-fallback"]).optional(),
  inspectedContent: z.boolean().optional(),
});

export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;

export function scoreToRiskLevel(score: number): RiskLevel {
  if (score >= 85) return "CRITICAL";
  if (score >= 60) return "HIGH";
  if (score >= 30) return "MEDIUM";
  return "LOW";
}
