"use client";

import React, { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileWarning,
  Globe,
  Info,
  Landmark,
  Link2,
  Loader2,
  Lock,
  Menu,
  MessageSquare,
  PhoneCall,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";
import { AnalysisResult } from "@/lib/types";
import { HeroVisual } from "./HeroVisual";
import { RiskGauge } from "./RiskGauge";

const TEXT_SAMPLES = [
  {
    label: "Bank KYC Scam",
    text: "URGENT: Your SBI bank account will be frozen within 2 hours because your PAN KYC is pending. Update immediately at http://sbi-kyc-update.xyz or share your OTP.",
  },
  {
    label: "Courier Scam",
    text: "India Post: Your parcel could not be delivered due to incomplete address. Pay Rs 25 redelivery fee within 12 hours at https://bit.ly/indiapost-parcel-pay",
  },
  {
    label: "Digital Arrest",
    text: "This is Mumbai Cyber Crime CBI Officer. An arrest warrant is issued under your Aadhaar for money laundering. Stay on Skype video call right now and do not tell anyone.",
  },
  {
    label: "Job Offer Scam",
    text: "Work from home part-time job! Earn Rs 5,000 daily liking YouTube videos on Telegram task group. Pay Rs 999 registration fee to unlock earnings.",
  },
  {
    label: "Legitimate Message",
    text: "Hi Mom, I reached home safely from the office. Let us talk tomorrow morning after breakfast. Love you!",
  },
];

const URL_SAMPLES = [
  { label: "Fake Bank URL", url: "http://sbi-kyc-verify.xyz/login" },
  { label: "Shortened Link", url: "https://bit.ly/free-reward-claim" },
  { label: "Official Site", url: "https://www.rbi.org.in" },
];

const COVERAGE_CATEGORIES = [
  { name: "Bank & KYC Fraud", desc: "Account-freeze threats, OTP/PIN phishing" },
  { name: "Digital Arrest & Police", desc: "Fake CBI, TRAI, ED & customs intimidation" },
  { name: "Courier & Parcel Scams", desc: "Undelivered package & customs-fee links" },
  { name: "Job & Investment Lures", desc: "Telegram task scams & guaranteed-return traps" },
  { name: "Phishing & Lookalike URLs", desc: "Typosquatted domains, shorteners & .apk links" },
];

export function VeyloraDashboard() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Message Analyser state
  const [messageText, setMessageText] = useState("");
  const [textLoading, setTextLoading] = useState(false);
  const [textError, setTextError] = useState<string | null>(null);

  // URL Checker state
  const [urlInput, setUrlInput] = useState("");
  const [urlLoading, setUrlLoading] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);

  // Shared Result Dashboard state
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [resultSource, setResultSource] = useState<"message" | "url" | null>(null);

  const resultsRef = useRef<HTMLElement | null>(null);

  function scrollToResults() {
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }

  async function handleAnalyzeText(e: React.FormEvent) {
    e.preventDefault();
    setTextError(null);

    const trimmed = messageText.trim();
    if (trimmed.length < 5) {
      setTextError("Please paste a message with at least 5 characters.");
      return;
    }

    setTextLoading(true);
    try {
      const res = await fetch("/api/analyze-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTextError(data.error || "Could not analyse this message. Please try again.");
        return;
      }
      setResult(data.result);
      setResultSource("message");
      scrollToResults();
    } catch {
      setTextError("Network error while contacting Veylora AI. Please check your connection.");
    } finally {
      setTextLoading(false);
    }
  }

  async function handleAnalyzeUrl(e: React.FormEvent) {
    e.preventDefault();
    setUrlError(null);

    const trimmed = urlInput.trim();
    if (trimmed.length < 3) {
      setUrlError("Please enter a website link to check (e.g. https://example.com).");
      return;
    }

    setUrlLoading(true);
    try {
      const res = await fetch("/api/analyze-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUrlError(data.error || "Could not check this link. Please verify the address.");
        return;
      }
      setResult(data.result);
      setResultSource("url");
      scrollToResults();
    } catch {
      setUrlError("Network error while checking this link. Please try again.");
    } finally {
      setUrlLoading(false);
    }
  }

  return (
    <div className="min-h-screen text-[#FFFAFB]">
      {/* 1. Compact Enterprise Navigation */}
      <header className="sticky top-0 z-50 border-b border-[#DCAAB4]/12 bg-[#1C040A]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a href="#home" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#FF304B]/40 bg-[#620814]">
              <Shield className="h-4 w-4 text-[#FFFAFB]" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-[#FFFAFB]">
              Veylora <span className="text-[#FF304B]">AI</span>
            </span>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#DCAAB4] md:flex">
            <a href="#home" className="transition-colors hover:text-[#FFFAFB]">
              Overview
            </a>
            <a href="#analyse" className="transition-colors hover:text-[#FFFAFB]">
              Threat Lab
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-[#FFFAFB]">
              How It Works
            </a>
            <a href="#safety-guide" className="transition-colors hover:text-[#FFFAFB]">
              Safety Guide
            </a>
            <a
              href="#analyse"
              className="rounded-lg bg-[#DC143C] px-4 py-2 text-sm font-semibold text-[#FFFAFB] transition-colors hover:bg-[#FF304B]"
            >
              Get Started
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-lg border border-[#DCAAB4]/20 bg-[#3E0814]/50 p-2 text-[#FFFAFB] md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[#DCAAB4]/12 bg-[#1C040A] px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm font-medium text-[#DCAAB4]">
              <a href="#home" onClick={() => setMobileMenuOpen(false)} className="py-1 hover:text-[#FFFAFB]">
                Overview
              </a>
              <a href="#analyse" onClick={() => setMobileMenuOpen(false)} className="py-1 hover:text-[#FFFAFB]">
                Threat Lab
              </a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="py-1 hover:text-[#FFFAFB]">
                How It Works
              </a>
              <a href="#safety-guide" onClick={() => setMobileMenuOpen(false)} className="py-1 hover:text-[#FFFAFB]">
                Safety Guide
              </a>
              <a
                href="#analyse"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-1 inline-flex w-fit rounded-lg bg-[#DC143C] px-4 py-2 text-sm font-semibold text-[#FFFAFB]"
              >
                Get Started
              </a>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* 2. Hero Section */}
        <section id="home" className="border-b border-[#DCAAB4]/10 py-14 sm:py-18 lg:py-22">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-md border border-[#DC143C]/35 bg-[#3E0814]/60 px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#DCAAB4] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF304B]" />
                Digital Scam &amp; Phishing Intelligence
              </div>

              <h1 className="font-display mt-5 text-4xl leading-[1.1] font-bold tracking-tight text-[#FFFAFB] sm:text-5xl lg:text-[3.4rem]">
                See Through <br className="hidden sm:inline" />
                the Deception.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#DCAAB4] sm:text-lg">
                Your AI-powered shield against digital fraud. Inspect suspicious SMS, WhatsApp
                messages, and website links in plain English before you click, reply, or pay.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#analyse-message"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#DC143C] px-5 py-3 text-sm font-semibold text-[#FFFAFB] transition-colors hover:bg-[#FF304B]"
                >
                  Analyse a Message
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#check-url"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#DCAAB4]/25 bg-[#3E0814]/45 px-5 py-3 text-sm font-semibold text-[#FFFAFB] transition-colors hover:border-[#DC143C] hover:bg-[#3E0814]/80"
                >
                  Check a URL
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>

              {/* Clean hairline capability strip */}
              <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[#DCAAB4]/12 pt-6 sm:grid-cols-3">
                <div>
                  <div className="text-sm font-semibold text-[#FFFAFB]">0–100 Risk Scoring</div>
                  <div className="mt-0.5 text-xs text-[#DCAAB4]/80">
                    Clear Low to Critical verdict
                  </div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#FFFAFB]">Exact Evidence</div>
                  <div className="mt-0.5 text-xs text-[#DCAAB4]/80">
                    Flags manipulative phrases
                  </div>
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#FFFAFB]">SSRF-Safe URL Check</div>
                  <div className="mt-0.5 text-xs text-[#DCAAB4]/80">
                    Never opens risky pages
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <HeroVisual />
            </div>
          </div>
        </section>

        {/* 3. Analysis Interface (Threat Lab) */}
        <section id="analyse" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <div className="text-[11px] font-semibold tracking-[0.16em] text-[#FF304B] uppercase">
                01 / Threat Lab
              </div>
              <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#FFFAFB] sm:text-3xl">
                Inspect a Suspicious Message or Link
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#DCAAB4]/85">
              Paste any text or URL below, or select a realistic sample to see how Veylora AI
              evaluates fraud tactics.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Message Analyser Workbench */}
            <div id="analyse-message" className="saas-surface rounded-xl p-6">
              <div className="flex items-center justify-between border-b border-[#DCAAB4]/12 pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DC143C]/40 bg-[#620814]/70">
                    <MessageSquare className="h-4 w-4 text-[#FFFAFB]" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#FFFAFB]">
                      Analyse a Message
                    </h3>
                    <p className="text-xs text-[#DCAAB4]/80">
                      SMS, WhatsApp, or email text
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-[#DCAAB4]/65">
                  {messageText.length} / 5000
                </span>
              </div>

              <div className="mt-4">
                <div className="mb-2 text-[11px] font-semibold tracking-wider text-[#DCAAB4]/75 uppercase">
                  Quick Test Examples
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {TEXT_SAMPLES.map((sample) => (
                    <button
                      key={sample.label}
                      type="button"
                      onClick={() => {
                        setMessageText(sample.text);
                        setTextError(null);
                      }}
                      className="rounded-md border border-[#DCAAB4]/18 bg-[#1C040A]/80 px-2.5 py-1 text-xs font-medium text-[#DCAAB4] transition-colors hover:border-[#DC143C] hover:text-[#FFFAFB]"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleAnalyzeText} className="mt-4 space-y-4">
                <textarea
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  rows={5}
                  maxLength={5000}
                  placeholder="Paste the suspicious message here (e.g. 'Your bank account will be frozen within 2 hours...')"
                  aria-label="Suspicious message text"
                  className="w-full rounded-lg border border-[#DCAAB4]/20 bg-[#1C040A] p-3.5 text-sm leading-relaxed text-[#FFFAFB] placeholder:text-[#DCAAB4]/40 focus:border-[#DC143C] focus:ring-1 focus:ring-[#DC143C] focus:outline-none"
                />

                {textError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg border border-[#FF304B]/50 bg-[#620814]/50 p-3 text-xs text-[#FFFAFB]"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF304B]" />
                    <span>{textError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={textLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#DC143C] px-5 py-3 text-sm font-semibold text-[#FFFAFB] transition-colors hover:bg-[#FF304B] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {textLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analysing Message...
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4" />
                      Analyse Message
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              <p className="mt-4 border-t border-[#DCAAB4]/10 pt-3 text-xs text-[#DCAAB4]/75">
                <strong className="text-[#FFFAFB]">Guidance:</strong> Watch out for artificial
                urgency, threats of account suspension, or requests for OTPs and PINs.
              </p>
            </div>

            {/* URL Checker Workbench */}
            <div id="check-url" className="saas-surface flex flex-col justify-between rounded-xl p-6">
              <div>
                <div className="flex items-center justify-between border-b border-[#DCAAB4]/12 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DC143C]/40 bg-[#620814]/70">
                      <Link2 className="h-4 w-4 text-[#FFFAFB]" />
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#FFFAFB]">
                        Check a URL
                      </h3>
                      <p className="text-xs text-[#DCAAB4]/80">
                        Website link &amp; domain verification
                      </p>
                    </div>
                  </div>
                  <span className="rounded border border-[#DCAAB4]/18 bg-[#1C040A] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#DCAAB4] uppercase">
                    SSRF-Safe
                  </span>
                </div>

                <div className="mt-4">
                  <div className="mb-2 text-[11px] font-semibold tracking-wider text-[#DCAAB4]/75 uppercase">
                    Quick Test Links
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {URL_SAMPLES.map((sample) => (
                      <button
                        key={sample.label}
                        type="button"
                        onClick={() => {
                          setUrlInput(sample.url);
                          setUrlError(null);
                        }}
                        className="rounded-md border border-[#DCAAB4]/18 bg-[#1C040A]/80 px-2.5 py-1 text-xs font-medium text-[#DCAAB4] transition-colors hover:border-[#DC143C] hover:text-[#FFFAFB]"
                      >
                        {sample.label}
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleAnalyzeUrl} className="mt-4 space-y-4">
                  <input
                    type="text"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    maxLength={2048}
                    placeholder="e.g. https://fake-bank-kyc.xyz/login"
                    aria-label="Website URL to verify"
                    className="w-full rounded-lg border border-[#DCAAB4]/20 bg-[#1C040A] px-3.5 py-3.5 text-sm text-[#FFFAFB] placeholder:text-[#DCAAB4]/40 focus:border-[#DC143C] focus:ring-1 focus:ring-[#DC143C] focus:outline-none"
                  />

                  {urlError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-lg border border-[#FF304B]/50 bg-[#620814]/50 p-3 text-xs text-[#FFFAFB]"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF304B]" />
                      <span>{urlError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={urlLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#DC143C] px-5 py-3 text-sm font-semibold text-[#FFFAFB] transition-colors hover:bg-[#FF304B] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {urlLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Checking Link...
                      </>
                    ) : (
                      <>
                        <Globe className="h-4 w-4" />
                        Check URL
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>

              <p className="mt-4 border-t border-[#DCAAB4]/10 pt-3 text-xs text-[#DCAAB4]/75">
                <strong className="text-[#FFFAFB]">Safety Note:</strong> Veylora inspects domain
                structure, lookalike patterns, and shorteners without fetching external webpages.
              </p>
            </div>
          </div>
        </section>

        {/* 4. Results Dashboard (Threat Assessment Report) */}
        {result && (
          <section
            ref={resultsRef}
            id="results"
            aria-live="polite"
            className="mx-auto max-w-6xl px-4 pb-14 sm:px-6"
          >
            <div className="saas-surface-elevated rounded-xl p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCAAB4]/15 pb-4">
                <div className="flex items-center gap-2.5">
                  <ShieldAlert className="h-5 w-5 text-[#FF304B]" />
                  <h2 className="font-display text-xl font-bold text-[#FFFAFB]">
                    Threat Assessment Report —{" "}
                    {resultSource === "url" ? "Website URL" : "Text Message"}
                  </h2>
                </div>
                <span className="rounded-md border border-[#DCAAB4]/20 bg-[#1C040A] px-2.5 py-1 text-[11px] font-medium text-[#DCAAB4]">
                  {result.analysisMode === "gemini"
                    ? "Engine: Gemini AI + Guardrails"
                    : "Engine: Veylora Heuristic Shield"}
                </span>
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <RiskGauge score={result.riskScore} riskLevel={result.riskLevel} />
                </div>

                <div className="flex flex-col justify-between gap-5 lg:col-span-8">
                  <div>
                    <h3 className="font-display text-2xl font-bold text-[#FFFAFB] sm:text-3xl">
                      {result.verdictHeadline}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#DCAAB4] sm:text-base">
                      {result.explanation}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="flex items-center gap-3 rounded-lg border border-[#DCAAB4]/15 bg-[#1C040A]/90 p-3.5">
                      <Landmark className="h-5 w-5 shrink-0 text-[#FF304B]" />
                      <div>
                        <div className="text-[11px] font-semibold tracking-wider text-[#DCAAB4]/70 uppercase">
                          Detected Category
                        </div>
                        <div className="text-sm font-bold text-[#FFFAFB]">{result.category}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-lg border border-[#DCAAB4]/15 bg-[#1C040A]/90 p-3.5">
                      <ShieldCheck className="h-5 w-5 shrink-0 text-[#FF304B]" />
                      <div>
                        <div className="text-[11px] font-semibold tracking-wider text-[#DCAAB4]/70 uppercase">
                          Inspection Scope
                        </div>
                        <div className="text-sm font-bold text-[#FFFAFB]">
                          {resultSource === "url"
                            ? "URL Structure Only (Safe)"
                            : "Full Message Content"}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Evidence & Tactics */}
              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <div className="rounded-lg border border-[#DCAAB4]/14 bg-[#1C040A]/85 p-5">
                  <h4 className="text-xs font-semibold tracking-wider text-[#DCAAB4] uppercase">
                    Flagged Suspicious Phrases
                  </h4>
                  {result.suspiciousPhrases.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {result.suspiciousPhrases.map((phrase, idx) => (
                        <span
                          key={idx}
                          className="rounded-md border border-[#DC143C]/40 bg-[#3E0814]/70 px-2.5 py-1 text-xs font-medium break-all text-[#FFFAFB]"
                        >
                          &ldquo;{phrase}&rdquo;
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2.5 text-sm text-[#DCAAB4]/75">
                      No suspicious phrases were flagged in this input.
                    </p>
                  )}
                </div>

                <div className="rounded-lg border border-[#DCAAB4]/14 bg-[#1C040A]/85 p-5">
                  <h4 className="text-xs font-semibold tracking-wider text-[#DCAAB4] uppercase">
                    Manipulation Tactics &amp; Indicators
                  </h4>
                  {result.manipulationTactics.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {result.manipulationTactics.map((tactic, idx) => (
                        <span
                          key={idx}
                          className="rounded-md border border-[#FF304B]/40 bg-[#620814]/60 px-2.5 py-1 text-xs font-semibold text-[#FFFAFB]"
                        >
                          {tactic}
                        </span>
                      ))}
                    </div>
                  )}
                  <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#DCAAB4] sm:text-sm">
                    {result.indicators.map((ind, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF304B]" />
                        <span>{ind}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Recommended Actions */}
              <div className="mt-5 rounded-lg border border-[#DC143C]/35 bg-[#3E0814]/45 p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#FFFAFB]">
                  <ShieldCheck className="h-4 w-4 text-[#FF304B]" />
                  Recommended Safety Actions
                </div>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {result.recommendedActions.map((action, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-[#FFFAFB]/90 sm:text-sm"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF304B]" />
                      <span>{action}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Uncertainty Notice */}
              <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#DCAAB4]/15 bg-[#1C040A] p-3.5 text-xs text-[#DCAAB4]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#FF304B]" />
                <span>{result.uncertaintyNote}</span>
              </div>
            </div>
          </section>
        )}

        {/* 5. How It Works — 4-Stage Pipeline */}
        <section id="how-it-works" className="border-t border-[#DCAAB4]/10 py-14 lg:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <div className="text-[11px] font-semibold tracking-[0.16em] text-[#FF304B] uppercase">
                02 / Verification Pipeline
              </div>
              <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#FFFAFB] sm:text-3xl">
                How Veylora AI Works
              </h2>
              <p className="mt-2 text-sm text-[#DCAAB4] sm:text-base">
                Four structured stages from suspicious input to clear, actionable guidance.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  step: "01",
                  title: "Paste Input",
                  desc: "Submit an SMS, WhatsApp message, email, or website link.",
                },
                {
                  step: "02",
                  title: "AI & Heuristic Scan",
                  desc: "Gemini AI and deterministic rules check for fraud patterns safely.",
                },
                {
                  step: "03",
                  title: "Review Evidence",
                  desc: "See the 0–100 risk score, exact flagged phrases, and tactics.",
                },
                {
                  step: "04",
                  title: "Act Safely",
                  desc: "Follow plain-English steps to verify through official channels.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="saas-surface flex flex-col justify-between rounded-xl p-5 transition-colors hover:border-[#DC143C]/45"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs font-bold tracking-widest text-[#FF304B]">
                        STEP {item.step}
                      </span>
                      <span className="h-px w-10 bg-[#DCAAB4]/20" />
                    </div>
                    <h3 className="font-display mt-4 text-lg font-bold text-[#FFFAFB]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#DCAAB4]/85">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. About & Coverage Matrix */}
        <section id="about" className="border-t border-[#DCAAB4]/10 py-14 lg:py-16">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <div className="text-[11px] font-semibold tracking-[0.16em] text-[#FF304B] uppercase">
                03 / About Veylora AI
              </div>
              <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#FFFAFB] sm:text-3xl">
                Built to Protect Everyday Users from Digital Fraud
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#DCAAB4] sm:text-base">
                Modern scams rely on panic, fake authority, and disguised links. Veylora AI
                translates complex threat signals into calm, plain-English explanations that
                anyone—including elderly family members—can understand in seconds.
              </p>
              <div className="mt-6 rounded-xl border border-[#DC143C]/30 bg-[#3E0814]/40 p-4">
                <div className="text-xs font-semibold tracking-wider text-[#FFFAFB] uppercase">
                  Our Mission
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#DCAAB4]">
                  Give people a reliable second opinion before they click an unknown link, share an
                  OTP, or transfer money under pressure.
                </p>
              </div>
            </div>

            <div className="saas-surface rounded-xl p-6 lg:col-span-7">
              <div className="border-b border-[#DCAAB4]/12 pb-3 text-xs font-semibold tracking-wider text-[#DCAAB4] uppercase">
                Scam Categories Detected
              </div>
              <div className="mt-4 divide-y divide-[#DCAAB4]/10">
                {COVERAGE_CATEGORIES.map((cat) => (
                  <div
                    key={cat.name}
                    className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center"
                  >
                    <span className="text-sm font-semibold text-[#FFFAFB]">{cat.name}</span>
                    <span className="text-xs text-[#DCAAB4]/80">{cat.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 7. Structured Safety Guide */}
        <section id="safety-guide" className="border-t border-[#DCAAB4]/10 py-14 lg:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <div className="text-[11px] font-semibold tracking-[0.16em] text-[#FF304B] uppercase">
                04 / Safety Playbook
              </div>
              <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#FFFAFB] sm:text-3xl">
                Four Essential Rules Against Scammers
              </h2>
              <p className="mt-2 text-sm text-[#DCAAB4] sm:text-base">
                Simple habits that stop the majority of SMS, WhatsApp, and phishing attacks.
              </p>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {[
                {
                  num: "01",
                  icon: Lock,
                  title: "Never Share OTP, PIN, or Bank Details",
                  why: "Scammers pretend to be bank staff or KYC officers to steal access.",
                  action: "No real bank or government agency ever asks for your OTP or PIN.",
                },
                {
                  num: "02",
                  icon: Link2,
                  title: "Verify Links Before You Click",
                  why: "Shortened URLs and lookalike domains hide fake login pages.",
                  action: "Open your bank or courier app directly instead of tapping message links.",
                },
                {
                  num: "03",
                  icon: ShieldAlert,
                  title: "Reject Unknown App Downloads (.apk)",
                  why: "Malicious .apk files can read SMS OTPs and hijack your device.",
                  action: "Install apps only from official Google Play or Apple App stores.",
                },
                {
                  num: "04",
                  icon: PhoneCall,
                  title: "Pause on Threats & Secrecy Demands",
                  why: "Digital arrest callers order you to stay on video and tell no one.",
                  action: "Hang up immediately and call a trusted family member or official helpline.",
                },
              ].map((rule) => {
                const Icon = rule.icon;
                return (
                  <div key={rule.num} className="saas-surface rounded-xl p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DC143C]/40 bg-[#620814]/70">
                          <Icon className="h-4 w-4 text-[#FFFAFB]" />
                        </span>
                        <h3 className="font-display text-base font-bold text-[#FFFAFB] sm:text-lg">
                          {rule.title}
                        </h3>
                      </div>
                      <span className="font-display text-xs font-bold text-[#FF304B]">
                        {rule.num}
                      </span>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-[#DCAAB4]/85 sm:text-sm">
                      <strong className="text-[#FFFAFB]">Why it matters:</strong> {rule.why}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#DCAAB4] sm:text-sm">
                      <strong className="text-[#FFFAFB]">What to do:</strong> {rule.action}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-col justify-between gap-3 rounded-xl border border-[#DC143C]/35 bg-[#3E0814]/45 px-5 py-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3 text-sm text-[#FFFAFB]">
                <Info className="h-4 w-4 shrink-0 text-[#FF304B]" />
                <span>
                  Suspect cyber fraud in India? Call national helpline <strong>1930</strong> or
                  report at <strong>cybercrime.gov.in</strong>.
                </span>
              </div>
              <a
                href="#analyse"
                className="shrink-0 text-xs font-semibold text-[#FF304B] hover:underline"
              >
                Check a suspicious message →
              </a>
            </div>
          </div>
        </section>

        {/* 8. Trust & Transparency (Our Limitations) */}
        <section className="border-t border-[#DCAAB4]/10 py-14 lg:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="saas-surface-elevated grid gap-8 rounded-xl p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[#FF304B] uppercase">
                  <FileWarning className="h-3.5 w-3.5" />
                  05 / Trust &amp; Transparency
                </div>
                <h2 className="font-display mt-1.5 text-2xl font-bold text-[#FFFAFB]">
                  Our Limitations
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#DCAAB4] sm:text-base">
                  Veylora AI detects common scam patterns and psychological manipulation, but no
                  automated system can catch every new fraud tactic. For your security, URL checks
                  analyse link structure only and never open external webpages.
                </p>
              </div>

              <div className="rounded-lg border border-[#DC143C]/40 bg-[#1C040A]/90 p-5 lg:col-span-5">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF304B]" />
                  <div>
                    <div className="text-sm font-bold text-[#FFFAFB]">
                      No AI tool is 100% certain.
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#DCAAB4]">
                      A low score does not guarantee a message or website is safe. Always verify
                      urgent financial or legal requests through an official phone number or app.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 9. Enterprise Footer */}
      <footer className="border-t border-[#DCAAB4]/12 bg-[#160308] py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#FF304B]/40 bg-[#620814]">
                  <Shield className="h-4 w-4 text-[#FFFAFB]" />
                </span>
                <span className="font-display text-lg font-bold text-[#FFFAFB]">
                  Veylora <span className="text-[#FF304B]">AI</span>
                </span>
              </div>
              <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#DCAAB4]/85 sm:text-sm">
                AI-powered scam and phishing detection designed to help everyday users pause,
                verify, and act safely online.
              </p>
            </div>

            <div className="lg:col-span-3">
              <div className="text-xs font-semibold tracking-wider text-[#FFFAFB] uppercase">
                Navigation
              </div>
              <ul className="mt-3 space-y-2 text-xs text-[#DCAAB4]">
                <li>
                  <a href="#home" className="hover:text-[#FFFAFB]">
                    Overview
                  </a>
                </li>
                <li>
                  <a href="#analyse" className="hover:text-[#FFFAFB]">
                    Threat Lab
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-[#FFFAFB]">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="#safety-guide" className="hover:text-[#FFFAFB]">
                    Safety Guide
                  </a>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-4">
              <div className="text-xs font-semibold tracking-wider text-[#FFFAFB] uppercase">
                Security Architecture
              </div>
              <ul className="mt-3 space-y-2 text-xs text-[#DCAAB4]/85">
                <li>• Server-side Gemini AI with schema validation</li>
                <li>• SSRF-protected URL structure inspection</li>
                <li>• Prompt-injection &amp; rate-limit safeguards</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-[#DCAAB4]/10 pt-6 text-xs text-[#DCAAB4]/70 sm:flex-row">
            <span>Veylora AI — Pause. Verify. Then Act.</span>
            <span>Built for digital fraud awareness &amp; protection.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
