"use client";

import React from "react";
import { RiskLevel } from "@/lib/types";

interface RiskGaugeProps {
  score: number;
  riskLevel: RiskLevel;
}

export function RiskGauge({ score, riskLevel }: RiskGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const badgeStyles: Record<RiskLevel, string> = {
    CRITICAL: "bg-[#DC143C] text-[#FFFAFB] border-[#FF304B]",
    HIGH: "bg-[#620814] text-[#FFFAFB] border-[#DC143C]",
    MEDIUM: "bg-[#3E0814] text-[#FFFAFB] border-[#DCAAB4]/40",
    LOW: "bg-[#1C040A] text-[#DCAAB4] border-[#DCAAB4]/25",
  };

  const strokeColor =
    riskLevel === "CRITICAL"
      ? "#FF304B"
      : riskLevel === "HIGH"
        ? "#DC143C"
        : riskLevel === "MEDIUM"
          ? "#DCAAB4"
          : "#DCAAB4";

  return (
    <div className="flex h-full flex-col items-center justify-center rounded-xl border border-[#DCAAB4]/15 bg-[#1C040A]/90 p-6">
      <div className="text-[11px] font-semibold tracking-[0.16em] text-[#DCAAB4]/80 uppercase">
        Threat Score
      </div>

      <div className="relative mt-4 flex h-36 w-36 items-center justify-center">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 132 132" aria-hidden="true">
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke="rgba(220, 170, 180, 0.12)"
            strokeWidth="10"
          />
          <circle
            cx="66"
            cy="66"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-4xl font-bold tracking-tight text-[#FFFAFB]">
            {clamped}
          </span>
          <span className="text-xs font-medium text-[#DCAAB4]/70">of 100</span>
        </div>
      </div>

      <span
        className={`mt-4 inline-flex items-center rounded-md border px-3.5 py-1 text-xs font-semibold tracking-wider uppercase ${badgeStyles[riskLevel]}`}
      >
        {riskLevel} RISK
      </span>
    </div>
  );
}
