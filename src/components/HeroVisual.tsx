"use client";

import React from "react";
import { Lock, Shield, ShieldCheck, ScanLine, GlobeLock } from "lucide-react";

export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      {/* Subtle architectural frame */}
      <div className="saas-surface-elevated relative overflow-hidden rounded-2xl p-6 sm:p-7">
        <div className="saas-grid-bg pointer-events-none absolute inset-0 opacity-60" />

        {/* Top Console Bar */}
        <div className="relative flex items-center justify-between border-b border-[#DCAAB4]/15 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#620814] text-[#FFFAFB]">
              <Shield className="h-4 w-4 text-[#FF304B]" />
            </span>
            <div>
              <div className="text-xs font-semibold tracking-wide text-[#FFFAFB]">
                VEYLORA SHIELD ENGINE
              </div>
              <div className="text-[11px] text-[#DCAAB4]/75">
                Multi-Layer Fraud Inspection
              </div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-[#DC143C]/40 bg-[#3E0814]/80 px-2.5 py-1 text-[11px] font-semibold tracking-wider text-[#FFFAFB] uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF304B]" />
            Active
          </span>
        </div>

        {/* Center Precision Shield Emblem */}
        <div className="relative my-7 flex items-center justify-center">
          <div className="relative flex h-40 w-40 items-center justify-center rounded-full border border-[#DCAAB4]/15 bg-[#1C040A]/80">
            <div className="flex h-28 w-28 items-center justify-center rounded-full border border-[#DC143C]/40 bg-[#3E0814]/50">
              <div className="flex h-18 w-18 items-center justify-center rounded-xl border border-[#FF304B]/50 bg-[#620814]/70">
                <ShieldCheck className="h-9 w-9 text-[#FFFAFB]" strokeWidth={1.6} />
              </div>
            </div>
          </div>
        </div>

        {/* Inspection Layers */}
        <div className="relative space-y-2.5">
          {[
            {
              icon: ScanLine,
              title: "Phrase & Intent Analysis",
              detail: "Extracts exact suspicious quotes & urgency cues",
            },
            {
              icon: Lock,
              title: "Manipulation Detection",
              detail: "Flags fear, authority, secrecy & financial lures",
            },
            {
              icon: GlobeLock,
              title: "SSRF-Protected Link Audit",
              detail: "Inspects URL structure without opening risky pages",
            },
          ].map((layer) => {
            const Icon = layer.icon;
            return (
              <div
                key={layer.title}
                className="flex items-start gap-3 rounded-lg border border-[#DCAAB4]/12 bg-[#1C040A]/85 px-3.5 py-2.5"
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#FF304B]" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#FFFAFB]">{layer.title}</div>
                  <div className="text-[11px] leading-snug text-[#DCAAB4]/80">
                    {layer.detail}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
