"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Info, Landmark, ShieldAlert, ShieldCheck } from "lucide-react";
import { AnalysisResult } from "@/lib/types";
import { RiskGauge } from "./RiskGauge";

interface ThreatResultCardProps {
  result: AnalysisResult;
  sourceLabel: string;
}

export function ThreatResultCard({ result, sourceLabel }: ThreatResultCardProps) {
  return (
    <div className="glass-panel-crimson rounded-xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#34252B] pb-3.5">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-[#E11D3F]" />
          <h3 className="font-display text-base font-bold text-[#F5F0F1]">
            {sourceLabel} — Threat Assessment
          </h3>
        </div>
        <span className="rounded border border-[#34252B] bg-[#090909] px-2.5 py-0.5 text-[11px] font-medium text-[#F5F0F1]/70">
          {result.analysisMode === "gemini" ? "Gemini AI + Guardrails" : "Veylora Heuristic Engine"}
        </span>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <RiskGauge score={result.riskScore} riskLevel={result.riskLevel} />
        </div>

        <div className="flex flex-col justify-between gap-4 lg:col-span-8">
          <div>
            <h4 className="font-display text-xl font-bold text-[#F5F0F1] sm:text-2xl">
              {result.verdictHeadline}
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-[#F5F0F1]/75">{result.explanation}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-lg border border-[#34252B] bg-[#090909]/80 p-3">
              <Landmark className="h-4 w-4 shrink-0 text-[#E11D3F]" />
              <div>
                <div className="text-[10px] font-semibold tracking-wider text-[#F5F0F1]/50 uppercase">
                  Category
                </div>
                <div className="text-xs font-semibold text-[#F5F0F1]">{result.category}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-[#34252B] bg-[#090909]/80 p-3">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#E11D3F]" />
              <div>
                <div className="text-[10px] font-semibold tracking-wider text-[#F5F0F1]/50 uppercase">
                  Inspection Mode
                </div>
                <div className="text-xs font-semibold text-[#F5F0F1]">
                  {result.inspectedContent === false ? "URL Structure Only (SSRF-Safe)" : "Full Text Scan"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-[#34252B] bg-[#090909]/75 p-4">
          <div className="text-[11px] font-semibold tracking-wider text-[#F5F0F1]/60 uppercase">
            Suspicious Language &amp; Evidence
          </div>
          {result.suspiciousPhrases.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {result.suspiciousPhrases.map((phrase, idx) => (
                <span
                  key={idx}
                  className="rounded border border-[#B51235]/50 bg-[#19070D] px-2 py-0.5 text-xs break-all text-[#F5F0F1]"
                >
                  &ldquo;{phrase}&rdquo;
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-xs text-[#F5F0F1]/55">No suspicious phrases detected.</p>
          )}
        </div>

        <div className="rounded-lg border border-[#34252B] bg-[#090909]/75 p-4">
          <div className="text-[11px] font-semibold tracking-wider text-[#F5F0F1]/60 uppercase">
            Warning Indicators &amp; Tactics
          </div>
          {result.manipulationTactics.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {result.manipulationTactics.map((tactic, idx) => (
                <span
                  key={idx}
                  className="rounded border border-[#E11D3F]/40 bg-[#650D20]/45 px-2 py-0.5 text-[11px] font-semibold text-[#F5F0F1]"
                >
                  {tactic}
                </span>
              ))}
            </div>
          )}
          <ul className="mt-2.5 space-y-1 text-xs text-[#F5F0F1]/75">
            {result.indicators.map((ind, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-[#E11D3F]" />
                <span>{ind}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-[#650D20] bg-[#19070D]/70 p-4">
        <div className="text-xs font-semibold text-[#F5F0F1]">Recommended Actions</div>
        <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
          {result.recommendedActions.map((act, idx) => (
            <li key={idx} className="flex items-start gap-2 text-xs text-[#F5F0F1]/85">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E11D3F]" />
              <span>{act}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#34252B] bg-[#090909] p-3 text-[11px] text-[#F5F0F1]/65">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E11D3F]" />
        <span>{result.uncertaintyNote}</span>
      </div>
    </div>
  );
}
