"use client";

import React, { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardPaste,
  Download,
  FileWarning,
  Info,
  Landmark,
  Lightbulb,
  Link2,
  Loader2,
  Lock,
  Menu,
  MessageSquareWarning,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { AnalysisResult } from "@/lib/types";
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
    <div className="min-h-screen text-white">
      {/* Sticky Navigation */}
      <header className="sticky top-0 z-50 border-b border-rose-900/40 bg-[#0b0204]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <a href="#home" className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-red-700 shadow-[0_0_16px_rgba(225,29,72,0.5)]">
              <Shield className="h-5 w-5 text-white" />
            </span>
            <span>Veylora AI</span>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-rose-100/85 md:flex">
            <a href="#home" className="transition hover:text-white">
              Home
            </a>
            <a href="#analyse" className="transition hover:text-white">
              Analyse
            </a>
            <a href="#how-it-works" className="transition hover:text-white">
              How It Works
            </a>
            <a href="#about" className="transition hover:text-white">
              About
            </a>
            <a
              href="#analyse"
              className="rounded-full bg-gradient-to-r from-rose-600 to-red-600 px-5 py-2 text-sm font-semibold text-white shadow-[0_0_20px_rgba(225,29,72,0.45)] transition hover:brightness-110"
            >
              Get Started
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-lg border border-rose-800/60 p-2 text-rose-100 md:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-rose-900/40 bg-[#120306] px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-base font-medium text-rose-100">
              <a href="#home" onClick={() => setMobileMenuOpen(false)}>
                Home
              </a>
              <a href="#analyse" onClick={() => setMobileMenuOpen(false)}>
                Analyse
              </a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>
                How It Works
              </a>
              <a href="#about" onClick={() => setMobileMenuOpen(false)}>
                About
              </a>
              <a
                href="#analyse"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-1 inline-flex w-fit rounded-full bg-rose-600 px-5 py-2 text-sm font-semibold text-white"
              >
                Get Started
              </a>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* 1. Hero Section */}
        <section id="home" className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 lg:pt-20 lg:pb-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-rose-700/50 bg-rose-950/60 px-3.5 py-1 text-xs font-semibold tracking-wide text-rose-200 uppercase">
                <Sparkles className="h-3.5 w-3.5 text-rose-400" />
                AI Scam &amp; Fraud Protection
              </div>
              <h1 className="text-4xl leading-tight font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                See Through <br className="hidden sm:inline" />
                the Deception.
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-rose-100/80 sm:text-xl">
                Your AI-powered shield against digital scams. Check suspicious messages and links
                in simple English before you act.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href="#analyse-message"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-600 to-red-600 px-6 py-3.5 text-base font-semibold text-white shadow-[0_0_25px_rgba(225,29,72,0.5)] transition hover:brightness-110"
                >
                  Analyse a Message
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#check-url"
                  className="inline-flex items-center gap-2 rounded-full border border-rose-500/70 bg-[#1a0509]/80 px-6 py-3.5 text-base font-semibold text-white transition hover:bg-rose-950/70"
                >
                  Check a URL
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="veylora-card flex items-center gap-3 rounded-xl px-4 py-3">
                  <ShieldAlert className="h-5 w-5 shrink-0 text-rose-400" />
                  <span className="text-sm font-medium text-rose-100">Detect Scams with AI</span>
                </div>
                <div className="veylora-card flex items-center gap-3 rounded-xl px-4 py-3">
                  <Target className="h-5 w-5 shrink-0 text-rose-400" />
                  <span className="text-sm font-medium text-rose-100">Know the Risk Instantly</span>
                </div>
                <div className="veylora-card flex items-center gap-3 rounded-xl px-4 py-3">
                  <ShieldCheck className="h-5 w-5 shrink-0 text-rose-400" />
                  <span className="text-sm font-medium text-rose-100">Stay Safe Online</span>
                </div>
              </div>
            </div>

            {/* Glowing Red Shield Graphic */}
            <div className="flex items-center justify-center lg:col-span-5">
              <div className="relative flex h-72 w-72 items-center justify-center sm:h-80 sm:w-80">
                <div className="absolute inset-4 rounded-full bg-red-600/20 blur-3xl" />
                <div className="relative flex h-60 w-52 items-center justify-center rounded-[2.5rem] border border-rose-500/40 bg-gradient-to-b from-rose-950/90 to-[#140306] shadow-[0_0_60px_rgba(225,29,72,0.35)]">
                  <Shield className="h-36 w-36 text-rose-500/90 drop-shadow-[0_0_24px_rgba(239,68,68,0.75)]" strokeWidth={1.5} />
                  <Lock className="absolute h-12 w-12 text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.6)]" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2 & 3. Analyse a Message + Check a URL */}
        <section id="analyse" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Analyse a Message Card */}
            <div id="analyse-message" className="veylora-card rounded-3xl p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-600/20 border border-rose-500/40">
                  <MessageSquareWarning className="h-6 w-6 text-rose-400" />
                </span>
                <div>
                  <h2 className="text-2xl font-bold text-white">Analyse a Message</h2>
                  <p className="text-sm text-rose-100/75">
                    Paste the suspicious SMS, WhatsApp message or email below:
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {TEXT_SAMPLES.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => {
                      setMessageText(sample.text);
                      setTextError(null);
                    }}
                    className="rounded-full border border-rose-800/70 bg-[#1a0509] px-3 py-1 text-xs font-medium text-rose-200 transition hover:border-rose-500 hover:bg-rose-950"
                  >
                    Try: {sample.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleAnalyzeText} className="mt-4 space-y-4">
                <textarea
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  rows={5}
                  maxLength={5000}
                  placeholder="e.g. Your account will be frozen. Click this link now..."
                  aria-label="Suspicious message text"
                  className="w-full rounded-2xl border border-rose-900/70 bg-[#0c0204] p-4 text-base text-white placeholder:text-rose-200/40 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/30 focus:outline-none"
                />

                {textError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-500/60 bg-red-950/60 p-3 text-sm text-red-100"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                    <span>{textError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={textLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-6 py-3.5 text-base font-semibold text-white shadow-[0_0_24px_rgba(225,29,72,0.4)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {textLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Analysing Message...
                    </>
                  ) : (
                    <>
                      <Search className="h-5 w-5" />
                      Analyse Message
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-5 flex items-start gap-3 rounded-xl border border-rose-900/50 bg-[#120306] p-3.5 text-sm text-rose-100/80">
                <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                <p>
                  <strong className="text-white">Tip:</strong> Be suspicious of messages that create
                  urgency, ask for personal information, or share unknown links.
                </p>
              </div>
            </div>

            {/* Check a URL Card */}
            <div id="check-url" className="veylora-card flex flex-col justify-between rounded-3xl p-6 sm:p-8">
              <div>
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-600/20 border border-rose-500/40">
                    <Link2 className="h-6 w-6 text-rose-400" />
                  </span>
                  <div>
                    <h2 className="text-2xl font-bold text-white">Check a URL</h2>
                    <p className="text-sm text-rose-100/75">
                      Enter a suspicious website link to verify:
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {URL_SAMPLES.map((sample) => (
                    <button
                      key={sample.label}
                      type="button"
                      onClick={() => {
                        setUrlInput(sample.url);
                        setUrlError(null);
                      }}
                      className="rounded-full border border-rose-800/70 bg-[#1a0509] px-3 py-1 text-xs font-medium text-rose-200 transition hover:border-rose-500 hover:bg-rose-950"
                    >
                      Try: {sample.label}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleAnalyzeUrl} className="mt-4 space-y-4">
                  <input
                    type="text"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    maxLength={2048}
                    placeholder="e.g. https://fake-bank.in"
                    aria-label="Website URL to verify"
                    className="w-full rounded-2xl border border-rose-900/70 bg-[#0c0204] px-4 py-4 text-base text-white placeholder:text-rose-200/40 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/30 focus:outline-none"
                  />

                  {urlError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-red-500/60 bg-red-950/60 p-3 text-sm text-red-100"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                      <span>{urlError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={urlLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-6 py-3.5 text-base font-semibold text-white shadow-[0_0_24px_rgba(225,29,72,0.4)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {urlLoading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Checking Link...
                      </>
                    ) : (
                      <>
                        <Search className="h-5 w-5" />
                        Check URL
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>

              <div className="mt-5 flex items-start gap-3 rounded-xl border border-rose-900/50 bg-[#120306] p-3.5 text-sm text-rose-100/80">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                <p>
                  <strong className="text-white">Note:</strong> URL analysis inspects the link
                  structure safely without opening the page and may not detect every harmful site.
                  Always verify before browsing.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Results Dashboard */}
        {result && (
          <section
            ref={resultsRef}
            id="results"
            aria-live="polite"
            className="mx-auto max-w-6xl px-4 py-8 sm:px-6"
          >
            <div className="veylora-card rounded-3xl p-6 sm:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-rose-900/50 pb-4">
                <div className="flex items-center gap-2.5">
                  <ShieldAlert className="h-6 w-6 text-rose-400" />
                  <h2 className="text-xl font-bold text-white sm:text-2xl">
                    Analysis Results ({resultSource === "url" ? "Website URL" : "Text Message"})
                  </h2>
                </div>
                <span className="rounded-full border border-rose-800/70 bg-[#120306] px-3 py-1 text-xs font-medium text-rose-200/80">
                  {result.analysisMode === "gemini"
                    ? "Powered by Gemini AI"
                    : "Veylora Safety Engine"}
                </span>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <RiskGauge score={result.riskScore} riskLevel={result.riskLevel} />
                </div>

                <div className="flex flex-col justify-between gap-4 lg:col-span-8">
                  <div>
                    <h3 className="text-2xl font-extrabold text-white sm:text-3xl">
                      {result.verdictHeadline}
                    </h3>
                    <p className="mt-3 text-base leading-relaxed text-rose-100/90">
                      {result.explanation}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 rounded-2xl border border-rose-800/60 bg-[#120306] p-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-600/20 text-rose-400">
                      <Landmark className="h-6 w-6" />
                    </span>
                    <div>
                      <div className="text-xs font-semibold tracking-wider text-rose-200/70 uppercase">
                        Detected Category
                      </div>
                      <div className="text-lg font-bold text-white">{result.category}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Suspicious Phrases & Manipulation Tactics */}
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-rose-900/50 bg-[#120306]/90 p-5">
                  <h4 className="text-base font-bold text-white">Suspicious Phrases</h4>
                  {result.suspiciousPhrases.length > 0 ? (
                    <ul className="mt-3 space-y-2">
                      {result.suspiciousPhrases.map((phrase, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-rose-100">
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-rose-500" />
                          <span className="break-all">&ldquo;{phrase}&rdquo;</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-rose-200/70">
                      No suspicious phrases were flagged in this input.
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-rose-900/50 bg-[#120306]/90 p-5">
                  <h4 className="text-base font-bold text-white">Manipulation Tactics</h4>
                  {result.manipulationTactics.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {result.manipulationTactics.map((tactic, idx) => (
                        <span
                          key={idx}
                          className="rounded-full border border-rose-600/50 bg-rose-950/80 px-3.5 py-1 text-sm font-medium text-rose-100"
                        >
                          {tactic}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-sm text-rose-200/70">
                      No obvious psychological pressure tactics detected.
                    </p>
                  )}

                  {result.indicators.length > 0 && (
                    <div className="mt-4 border-t border-rose-900/40 pt-3">
                      <div className="text-xs font-semibold tracking-wider text-rose-200/70 uppercase">
                        Key Indicators
                      </div>
                      <ul className="mt-2 space-y-1.5 text-sm text-rose-100/85">
                        {result.indicators.map((ind, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />
                            <span>{ind}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* Recommended Action */}
              <div className="mt-6 rounded-2xl border border-rose-500/40 bg-rose-950/35 p-5">
                <div className="flex items-center gap-2.5 text-base font-bold text-white">
                  <ShieldCheck className="h-5 w-5 text-rose-400" />
                  Recommended Action
                </div>
                <ul className="mt-3 space-y-2">
                  {result.recommendedActions.map((action, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-rose-100 sm:text-base">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                      <span>{action}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Uncertainty Notice */}
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-900/50 bg-[#100205] p-3.5 text-xs text-rose-200/80 sm:text-sm">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{result.uncertaintyNote}</span>
              </div>
            </div>
          </section>
        )}

        {/* 5. How It Works */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">How It Works</h2>
            <p className="mt-2 text-base text-rose-100/75">
              A simple 4-step process to keep you safe.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "1",
                title: "Paste",
                desc: "Your message or link",
                icon: ClipboardPaste,
              },
              {
                step: "2",
                title: "Analyse",
                desc: "With the power of AI",
                icon: Search,
              },
              {
                step: "3",
                title: "Understand",
                desc: "See the risk & reason",
                icon: Lightbulb,
              },
              {
                step: "4",
                title: "Act Safely",
                desc: "Follow our recommendations",
                icon: ShieldCheck,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="veylora-card relative flex flex-col items-center rounded-2xl p-6 text-center"
                >
                  <span className="mb-4 flex h-8 w-8 items-center justify-center rounded-full border border-rose-500/60 bg-rose-950 text-sm font-bold text-rose-200">
                    {item.step}
                  </span>
                  <Icon className="mb-3 h-8 w-8 text-rose-400" />
                  <h3 className="text-lg font-bold text-white">{item.title}</h3>
                  <p className="mt-1 text-sm text-rose-100/75">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6. About Veylora AI */}
        <section id="about" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="veylora-card grid items-center gap-8 rounded-3xl p-8 lg:grid-cols-12 lg:p-10">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-8 w-8 text-rose-400" />
                <h2 className="text-3xl font-extrabold text-white">About Veylora AI</h2>
              </div>
              <p className="mt-3 text-lg font-semibold text-rose-200">
                Your trusted AI companion against online fraud.
              </p>
              <p className="mt-4 text-base leading-relaxed text-rose-100/80">
                Veylora AI helps you identify scams, understand psychological manipulation tactics,
                and stay safe in the digital world—written in clear, everyday English for everyone.
              </p>

              <div className="mt-6 rounded-2xl border border-rose-800/60 bg-[#120306] p-5">
                <div className="flex items-center gap-2.5 text-lg font-bold text-white">
                  <Target className="h-5 w-5 text-rose-400" />
                  Our Mission
                </div>
                <p className="mt-2 text-sm leading-relaxed text-rose-100/80 sm:text-base">
                  To protect people—especially families and elderly users—from digital fraud using
                  transparent, easy-to-understand AI technology.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center lg:col-span-5">
              <div className="relative flex h-64 w-64 items-center justify-center rounded-3xl border border-rose-800/50 bg-gradient-to-b from-rose-950/70 to-[#110205]">
                <div className="absolute inset-6 rounded-full bg-red-600/20 blur-2xl" />
                <ShieldAlert className="relative h-28 w-28 text-rose-500 drop-shadow-[0_0_24px_rgba(225,29,72,0.65)]" strokeWidth={1.4} />
              </div>
            </div>
          </div>
        </section>

        {/* 7. Safety Tips */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-7 w-7 text-rose-400" />
            <div>
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">Safety Tips</h2>
              <p className="text-sm text-rose-100/75">
                Stay one step ahead of scammers. Follow these simple rules:
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Lock, text: "Never share OTP, PIN or bank details" },
              { icon: Link2, text: "Don't click suspicious links" },
              { icon: Download, text: "Avoid unknown downloads (.apk)" },
              { icon: ShieldCheck, text: "Verify before you trust" },
            ].map((tip) => {
              const Icon = tip.icon;
              return (
                <div
                  key={tip.text}
                  className="veylora-card flex flex-col items-center rounded-2xl p-6 text-center"
                >
                  <Icon className="mb-3 h-7 w-7 text-rose-400" />
                  <p className="text-sm font-semibold text-rose-100 sm:text-base">{tip.text}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center gap-3 rounded-xl border border-rose-900/50 bg-[#140407] px-4 py-3 text-sm text-rose-100/85">
            <Info className="h-5 w-5 shrink-0 text-rose-400" />
            <span>When in doubt, check with official sources or trusted family members.</span>
          </div>
        </section>

        {/* 8. Our Limitations */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="veylora-card rounded-3xl p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <FileWarning className="h-7 w-7 text-rose-400" />
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">Our Limitations</h2>
            </div>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-rose-100/80">
              Veylora AI is designed to detect common scams and manipulation tactics, but it may not
              catch every fraudulent attempt. Always use your judgment and verify important financial
              or legal requests independently.
            </p>
            <div className="mt-5 flex items-center gap-3 rounded-2xl border border-rose-600/50 bg-rose-950/40 p-4 text-sm text-rose-100 sm:text-base">
              <AlertTriangle className="h-6 w-6 shrink-0 text-rose-400" />
              <div>
                <strong className="text-white">Remember:</strong> No AI tool is 100% perfect. When
                in doubt, double-check!
              </div>
            </div>
          </div>
        </section>

        {/* 9. Final CTA & Footer */}
        <section className="mx-auto max-w-6xl px-4 pt-12 pb-16 text-center sm:px-6">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-500/50 bg-rose-950/80 shadow-[0_0_30px_rgba(225,29,72,0.5)]">
            <ShieldCheck className="h-9 w-9 text-rose-400" />
          </div>
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Stay Alert. Stay Safe.</h2>
          <p className="mt-2 text-base text-rose-100/80">
            Together, we can build a safer digital India.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <a
              href="#analyse-message"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-600 to-red-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_20px_rgba(225,29,72,0.45)] transition hover:brightness-110"
            >
              Analyse a Message
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#check-url"
              className="inline-flex items-center gap-2 rounded-full border border-rose-500/70 bg-[#1a0509] px-6 py-3 text-sm font-semibold text-white transition hover:bg-rose-950"
            >
              Check a URL
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-rose-900/40 bg-[#070102] py-6 text-center text-sm text-rose-200/70">
        Veylora AI | Pause. Verify. Then Act.
      </footer>
    </div>
  );
}
