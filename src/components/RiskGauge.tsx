"use client";

import React from "react";
import { RiskLevel } from "@/lib/types";

interface RiskGaugeProps {
  score: number;
  riskLevel: RiskLevel;
}

export function RiskGauge({ score, riskLevel }: RiskGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const semantic =
    riskLevel === "CRITICAL" || riskLevel === "HIGH"
      ? {
          stroke: "#E11D3F",
          badge: "border-[#E11D3F]/60 bg-[#650D20]/60 text-[#F5F0F1]",
          label: riskLevel === "CRITICAL" ? "CRITICAL THREAT" : "HIGH RISK",
        }
      : riskLevel === "MEDIUM"
        ? {
            stroke: "#F59E0B",
            badge: "border-amber-500/50 bg-amber-950/50 text-amber-200",
            label: "SUSPICIOUS",
          }
        : {
            stroke: "#22C55E",
            badge: "border-emerald-500/50 bg-emerald-950/50 text-emerald-200",
            label: "SAFE / LOW RISK",
          };

  return (
    <div className="flex h-full flex-col items-center justify-center rounded-xl border border-[#34252B] bg-[#090909]/85 p-5">
      <div className="text-[10px] font-semibold tracking-[0.18em] text-[#F5F0F1]/55 uppercase">
        Risk Score
      </div>

      <div className="relative mt-3 flex h-32 w-32 items-center justify-center">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke="#24181D"
            strokeWidth="9"
          />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={semantic.stroke}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-3xl font-bold text-[#F5F0F1]">{clamped}</span>
          <span className="text-[11px] text-[#F5F0F1]/50">/ 100</span>
        </div>
      </div>

      <span
        className={`mt-3 inline-flex items-center rounded-md border px-3 py-1 text-[11px] font-semibold tracking-wider uppercase ${semantic.badge}`}
      >
        {semantic.label}
      </span>
    </div>
  );
}
