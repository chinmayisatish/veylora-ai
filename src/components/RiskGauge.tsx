"use client";

import React from "react";
import { RiskLevel } from "@/lib/types";

interface RiskGaugeProps {
  score: number;
  riskLevel: RiskLevel;
}

export function RiskGauge({ score, riskLevel }: RiskGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const badgeStyles: Record<RiskLevel, string> = {
    CRITICAL: "bg-red-600 text-white border-red-400 shadow-[0_0_20px_rgba(220,38,38,0.6)]",
    HIGH: "bg-rose-600/90 text-white border-rose-400/70 shadow-[0_0_16px_rgba(225,29,72,0.45)]",
    MEDIUM: "bg-rose-950 text-rose-200 border-rose-500/60",
    LOW: "bg-[#24090e] text-rose-100 border-rose-800/70",
  };

  const strokeColor =
    riskLevel === "CRITICAL"
      ? "#ef4444"
      : riskLevel === "HIGH"
        ? "#e11d48"
        : riskLevel === "MEDIUM"
          ? "#fb7185"
          : "#fda4af";

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-900/50 bg-[#120306]/90 p-6">
      <div className="relative flex h-40 w-40 items-center justify-center">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="rgba(136, 19, 55, 0.35)"
            strokeWidth="12"
          />
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-4xl font-extrabold tracking-tight text-white">
            {clamped}
          </span>
          <span className="text-xs font-medium text-rose-200/70">/ 100</span>
        </div>
      </div>

      <span
        className={`mt-3 inline-flex items-center rounded-full border px-4 py-1 text-xs font-bold tracking-wider uppercase ${badgeStyles[riskLevel]}`}
      >
        {riskLevel} RISK
      </span>
    </div>
  );
}
