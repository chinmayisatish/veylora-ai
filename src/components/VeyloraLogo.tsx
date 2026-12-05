"use client";

import React from "react";

interface VeyloraMarkProps {
  size?: number;
  className?: string;
}

export function VeyloraMark({ size = 34, className = "" }: VeyloraMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="veyloraV" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E11D3F" />
          <stop offset="55%" stopColor="#B51235" />
          <stop offset="100%" stopColor="#650D20" />
        </linearGradient>
        <linearGradient id="veyloraOrbit" x1="8" y1="40" x2="56" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#650D20" />
          <stop offset="48%" stopColor="#E11D3F" />
          <stop offset="100%" stopColor="#F5F0F1" />
        </linearGradient>
      </defs>
      {/* Subtle outer orbital reticle */}
      <circle cx="32" cy="32" r="28" stroke="rgba(225,29,63,0.18)" strokeWidth="1" />
      {/* Metallic Crimson V Emblem */}
      <path d="M13 15L32 51L51 15H41.5L32 34.5L22.5 15H13Z" fill="url(#veyloraV)" />
      <path d="M13 15L22.5 15L32 34.5L32 51L13 15Z" fill="rgba(245,240,241,0.10)" />
      {/* Orbital Ring */}
      <ellipse
        cx="32"
        cy="33"
        rx="25"
        ry="8.2"
        transform="rotate(-17 32 33)"
        stroke="url(#veyloraOrbit)"
        strokeWidth="2.1"
        fill="none"
      />
      {/* Specular Spark */}
      <circle cx="49" cy="20" r="2.1" fill="#F5F0F1" />
    </svg>
  );
}

interface VeyloraLogoProps {
  showTagline?: boolean;
  compact?: boolean;
}

export function VeyloraLogo({ showTagline = false, compact = false }: VeyloraLogoProps) {
  return (
    <div className="flex items-center gap-2.5">
      <VeyloraMark size={compact ? 28 : 34} />
      <div className="leading-none">
        <div
          className={`font-display font-bold tracking-[0.14em] text-[#F5F0F1] uppercase ${
            compact ? "text-sm" : "text-base"
          }`}
        >
          VEYLORA <span className="text-[#E11D3F]">AI</span>
        </div>
        {showTagline && (
          <div className="mt-1 text-[9px] font-medium tracking-[0.22em] text-[#F5F0F1]/55 uppercase">
            Intelligent Protection. <span className="text-[#E11D3F]">Beyond Detection.</span>
          </div>
        )}
      </div>
    </div>
  );
}
