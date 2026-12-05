"use client";

import React from "react";
import {
  ArrowRight,
  ChevronRight,
  Cpu,
  GlobeLock,
  Lock,
  Play,
  Radar,
  Shield,
  ShieldCheck,
} from "lucide-react";
import { VeyloraLogo, VeyloraMark } from "./VeyloraLogo";

export type AppView =
  | "landing"
  | "dashboard"
  | "analyser"
  | "url-checker"
  | "threat-analysis"
  | "reports"
  | "settings";

interface LandingPageProps {
  onNavigate: (view: AppView) => void;
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[#090909] text-[#F5F0F1]">
      {/* Compact Premium Navbar */}
      <header className="sticky top-0 z-50 border-b border-[#34252B]/80 bg-[#090909]/88 backdrop-blur-md">
        <div className="mx-auto flex h-15 max-w-6xl items-center justify-between px-4 sm:px-6">
          <button
            type="button"
            onClick={() => onNavigate("landing")}
            className="text-left focus:outline-none"
          >
            <VeyloraLogo compact />
          </button>

          <nav className="hidden items-center gap-7 text-xs font-medium text-[#F5F0F1]/75 md:flex">
            <a href="#top" className="transition-colors hover:text-[#F5F0F1]">
              Home
            </a>
            <a href="#features" className="transition-colors hover:text-[#F5F0F1]">
              Features
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-[#F5F0F1]">
              How It Works
            </a>
            <a href="#security" className="transition-colors hover:text-[#F5F0F1]">
              About
            </a>
            <a href="#faq" className="transition-colors hover:text-[#F5F0F1]">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              className="hidden rounded-lg border border-[#34252B] bg-[#181316] px-3 py-1.5 text-xs font-medium text-[#F5F0F1]/85 transition-colors hover:border-[#B51235] hover:text-[#F5F0F1] sm:inline-flex"
            >
              Command Centre
            </button>
            <button
              type="button"
              onClick={() => onNavigate("analyser")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E11D3F] px-3.5 py-1.5 text-xs font-semibold text-[#F5F0F1] shadow-[0_0_20px_-4px_rgba(225,29,63,0.65)] transition-all hover:bg-[#B51235]"
            >
              Get Started
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Section */}
        <section className="cyber-grid relative overflow-hidden border-b border-[#34252B]/70 py-14 sm:py-18">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_42%,rgba(181,18,53,0.22),transparent_52%)]" />

          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#650D20] bg-[#19070D]/90 px-3 py-1 text-[10px] font-semibold tracking-[0.22em] text-[#F5F0F1]/80 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E11D3F]" />
                Intelligent Protection
              </div>

              <h1 className="font-display mt-4 text-4xl font-bold tracking-tight text-[#F5F0F1] sm:text-5xl lg:text-[3.6rem]">
                Veylora <span className="text-[#E11D3F]">AI</span>
              </h1>
              <p className="font-display mt-2 text-xl font-semibold text-[#F5F0F1]/90 sm:text-2xl">
                Detect. Analyse. Stay Safe.
              </p>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#F5F0F1]/70 sm:text-base">
                AI-powered scam and phishing detection for a safer, smarter digital you. Inspect
                suspicious messages and website links in seconds before you act.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate("analyser")}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#E11D3F] px-5 py-2.5 text-sm font-semibold text-[#F5F0F1] shadow-[0_0_24px_-4px_rgba(225,29,63,0.7)] transition-all hover:bg-[#B51235]"
                >
                  Scan Now
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#34252B] bg-[#181316]/90 px-5 py-2.5 text-sm font-semibold text-[#F5F0F1] transition-colors hover:border-[#B51235]"
                >
                  <Play className="h-3.5 w-3.5 text-[#E11D3F]" />
                  Learn More
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate("url-checker")}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-[#F5F0F1]/75 transition-colors hover:text-[#E11D3F]"
                >
                  Check a URL <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Futuristic Shield + V Emblem Visual */}
            <div className="flex items-center justify-center lg:col-span-5">
              <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
                <div className="animate-radar absolute inset-0 rounded-full border border-dashed border-[#B51235]/35" />
                <div className="animate-scan-pulse absolute inset-5 rounded-full border border-[#E11D3F]/30 bg-[#19070D]/40" />
                <div className="glass-panel-crimson relative flex h-44 w-40 flex-col items-center justify-center rounded-2xl">
                  <VeyloraMark size={84} />
                  <span className="mt-2 text-[9px] font-semibold tracking-[0.22em] text-[#F5F0F1]/65 uppercase">
                    Shield Active
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Compact 4-item Feature Bar */}
          <div className="relative mx-auto mt-12 grid max-w-6xl grid-cols-2 gap-3 px-4 sm:px-6 lg:grid-cols-4">
            {[
              { icon: Cpu, label: "AI-Powered Detection" },
              { icon: GlobeLock, label: "SSRF-Safe URL Check" },
              { icon: Radar, label: "Threat Intelligence" },
              { icon: ShieldCheck, label: "Your Safety, Our Priority" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="glass-panel flex items-center gap-3 rounded-lg px-3.5 py-2.5"
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#E11D3F]" />
                  <span className="text-xs font-medium text-[#F5F0F1]/90">{item.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Features & Command Centre Preview */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <div className="text-[10px] font-semibold tracking-[0.2em] text-[#E11D3F] uppercase">
                Command Centre Modules
              </div>
              <h2 className="font-display mt-1 text-2xl font-bold text-[#F5F0F1]">
                Built for Real-World Scam Defence
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E11D3F] hover:underline"
            >
              Open Live Command Centre <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              {
                title: "AI Message Analyser",
                desc: "Detects Bank/KYC fraud, Digital Arrest threats, Courier scams, and Job lures with exact phrase evidence.",
                action: () => onNavigate("analyser"),
                cta: "Launch Analyser",
              },
              {
                title: "URL Security Checker",
                desc: "Audits domain structure, punycode, shorteners, and brand impersonation without loading risky pages.",
                action: () => onNavigate("url-checker"),
                cta: "Check a Link",
              },
              {
                title: "Reports & Threat Radar",
                desc: "Searchable scan history, risk distribution charts, and downloadable JSON threat reports.",
                action: () => onNavigate("reports"),
                cta: "View Reports",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="glass-panel flex flex-col justify-between rounded-xl p-5 transition-colors hover:border-[#B51235]/70"
              >
                <div>
                  <h3 className="font-display text-base font-bold text-[#F5F0F1]">{card.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#F5F0F1]/70">{card.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={card.action}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#E11D3F] hover:underline"
                >
                  {card.cta} <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="border-t border-[#34252B]/60 py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="text-[10px] font-semibold tracking-[0.2em] text-[#E11D3F] uppercase">
              Workflow
            </div>
            <h2 className="font-display mt-1 text-2xl font-bold text-[#F5F0F1]">
              How Veylora AI Protects You
            </h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { step: "01", title: "Paste Message or URL", desc: "Submit any suspicious SMS, WhatsApp text, or link." },
                { step: "02", title: "AI + Rule Inspection", desc: "Gemini AI & deterministic checks scan for fraud patterns." },
                { step: "03", title: "Review Risk Score", desc: "Get a 0–100 score, category, and exact flagged phrases." },
                { step: "04", title: "Act Safely", desc: "Follow clear, calm steps to verify via official channels." },
              ].map((s) => (
                <div key={s.step} className="glass-panel rounded-xl p-4">
                  <div className="font-display text-xs font-bold text-[#E11D3F]">{s.step}</div>
                  <div className="font-display mt-2 text-sm font-bold text-[#F5F0F1]">{s.title}</div>
                  <p className="mt-1 text-xs text-[#F5F0F1]/65">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Security & FAQ Compact Grid */}
        <section id="security" className="border-t border-[#34252B]/60 py-12">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-2">
            <div className="glass-panel rounded-xl p-6">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#E11D3F] uppercase">
                <Lock className="h-3.5 w-3.5" />
                Security &amp; Transparency
              </div>
              <h3 className="font-display mt-2 text-lg font-bold text-[#F5F0F1]">
                Built with Privacy &amp; Guardrails First
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#F5F0F1]/75">
                <li>• Server-side Gemini AI key — never exposed in frontend code.</li>
                <li>• Prompt-injection delimiters isolate untrusted user inputs.</li>
                <li>• SSRF protection blocks private/local IPs and never fetches unknown URLs.</li>
                <li>• Honest uncertainty notice: no AI tool guarantees 100% safety.</li>
              </ul>
            </div>

            <div id="faq" className="glass-panel rounded-xl p-6">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#E11D3F] uppercase">
                <Shield className="h-3.5 w-3.5" />
                Quick FAQ
              </div>
              <div className="mt-3 space-y-3 text-xs">
                <div>
                  <div className="font-semibold text-[#F5F0F1]">Does Veylora open suspicious links?</div>
                  <p className="mt-0.5 text-[#F5F0F1]/65">
                    No. It inspects URL structure, brand impersonation, and shorteners safely without fetching external webpages.
                  </p>
                </div>
                <div>
                  <div className="font-semibold text-[#F5F0F1]">What scams can it detect?</div>
                  <p className="mt-0.5 text-[#F5F0F1]/65">
                    Bank/KYC fraud, Digital Arrest/CBI impersonation, Courier/Parcel scams, Job &amp; Investment traps, and phishing URLs.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA Banner */}
        <section className="border-t border-[#34252B]/70 bg-[#19070D]/35 py-12 text-center">
          <div className="mx-auto max-w-3xl px-4">
            <h2 className="font-display text-2xl font-bold text-[#F5F0F1] sm:text-3xl">
              Veylora <span className="text-[#E11D3F]">AI</span>
            </h2>
            <p className="mt-1.5 text-xs tracking-[0.2em] text-[#F5F0F1]/70 uppercase">
              Intelligent Protection. Beyond Detection.
            </p>
            <button
              type="button"
              onClick={() => onNavigate("analyser")}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#E11D3F] px-6 py-2.5 text-sm font-semibold text-[#F5F0F1] shadow-[0_0_24px_-4px_rgba(225,29,63,0.65)] transition-all hover:bg-[#B51235]"
            >
              Start Scanning <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </main>

      {/* Compact Footer */}
      <footer className="border-t border-[#34252B] bg-[#090909] py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-[#F5F0F1]/55 sm:flex-row sm:px-6">
          <VeyloraLogo compact />
          <div>Intelligent Protection. Beyond Detection.</div>
          <div className="flex gap-4">
            <a href="#security" className="hover:text-[#F5F0F1]">
              Privacy Policy
            </a>
            <a href="#security" className="hover:text-[#F5F0F1]">
              Terms of Service
            </a>
            <a href="#faq" className="hover:text-[#F5F0F1]">
              Support
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
