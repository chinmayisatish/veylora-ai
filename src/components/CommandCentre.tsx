"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  GlobeLock,
  History,
  LayoutDashboard,
  Link2,
  Loader2,
  Menu,
  MessageSquare,
  Radar,
  Search,
  Settings as SettingsIcon,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import {
  clearScanHistory,
  DEFAULT_PREFS,
  loadScanHistory,
  loadUserPrefs,
  riskToSemanticLabel,
  saveScanRecord,
  saveUserPrefs,
  ScanRecord,
  UserPreferences,
} from "@/lib/scanHistory";
import { AnalysisResult } from "@/lib/types";
import { AppView } from "./LandingPage";
import { ThreatResultCard } from "./ThreatResultCard";
import { VeyloraLogo } from "./VeyloraLogo";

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
    label: "Legitimate",
    text: "Hi Mom, I reached home safely from the office. Let us talk tomorrow morning after breakfast. Love you!",
  },
];

const URL_SAMPLES = [
  { label: "Fake Bank URL", url: "http://sbi-kyc-verify.xyz/login" },
  { label: "Shortened Link", url: "https://bit.ly/free-reward-claim" },
  { label: "Official RBI", url: "https://www.rbi.org.in" },
];

interface CommandCentreProps {
  activeView: Exclude<AppView, "landing">;
  onNavigate: (view: AppView) => void;
}

export function CommandCentre({ activeView, onNavigate }: CommandCentreProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [history, setHistory] = useState<ScanRecord[]>([]);
  const [prefs, setPrefs] = useState<UserPreferences>(DEFAULT_PREFS);
  const [prefsSaved, setPrefsSaved] = useState(false);

  // Analyser state
  const [messageText, setMessageText] = useState("");
  const [textLoading, setTextLoading] = useState(false);
  const [textError, setTextError] = useState<string | null>(null);
  const [textResult, setTextResult] = useState<AnalysisResult | null>(null);

  // URL Checker state
  const [urlInput, setUrlInput] = useState("");
  const [urlLoading, setUrlLoading] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [urlResult, setUrlResult] = useState<AnalysisResult | null>(null);

  // Dashboard chart range
  const [chartRange, setChartRange] = useState<"7D" | "30D" | "90D">("7D");

  // Reports filter & modal
  const [reportSearch, setReportSearch] = useState("");
  const [reportFilter, setReportFilter] = useState<"ALL" | "Malicious" | "Suspicious" | "Safe">("ALL");
  const [selectedRecord, setSelectedRecord] = useState<ScanRecord | null>(null);

  // Settings tab
  const [settingsTab, setSettingsTab] = useState<"profile" | "notifications" | "security">("profile");

  useEffect(() => {
    setHistory(loadScanHistory());
    setPrefs(loadUserPrefs());
  }, []);

  const stats = useMemo(() => {
    const total = history.length;
    const malicious = history.filter((r) => riskToSemanticLabel(r.result.riskLevel) === "Malicious").length;
    const suspicious = history.filter((r) => riskToSemanticLabel(r.result.riskLevel) === "Suspicious").length;
    const safe = history.filter((r) => riskToSemanticLabel(r.result.riskLevel) === "Safe").length;
    const protectionRate = total > 0 ? Math.round(((safe + suspicious) / total) * 1000) / 10 : 100;
    return { total, malicious, suspicious, safe, protectionRate };
  }, [history]);

  const filteredReports = useMemo(() => {
    return history.filter((item) => {
      const label = riskToSemanticLabel(item.result.riskLevel);
      const matchesFilter = reportFilter === "ALL" || label === reportFilter;
      const q = reportSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.inputPreview.toLowerCase().includes(q) ||
        item.result.category.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [history, reportFilter, reportSearch]);

  async function runTextScan(e: React.FormEvent) {
    e.preventDefault();
    setTextError(null);
    const trimmed = messageText.trim();
    if (trimmed.length < 5) {
      setTextError("Please enter at least 5 characters to analyse.");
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
        setTextError(data.error || "Analysis failed. Please try again.");
        return;
      }
      setTextResult(data.result);
      if (prefs.autoSaveHistory) {
        const record: ScanRecord = {
          id: `scan_${Date.now()}`,
          timestamp: new Date().toLocaleString(),
          type: "Message Scan",
          inputPreview: trimmed.slice(0, 90) + (trimmed.length > 90 ? "…" : ""),
          result: data.result,
        };
        setHistory(saveScanRecord(record));
      }
    } catch {
      setTextError("Network error contacting Veylora AI.");
    } finally {
      setTextLoading(false);
    }
  }

  async function runUrlScan(e: React.FormEvent) {
    e.preventDefault();
    setUrlError(null);
    const trimmed = urlInput.trim();
    if (trimmed.length < 3) {
      setUrlError("Please enter a valid website URL (e.g. https://example.com).");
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
        setUrlError(data.error || "Could not check this URL.");
        return;
      }
      setUrlResult(data.result);
      if (prefs.autoSaveHistory) {
        const record: ScanRecord = {
          id: `scan_${Date.now()}`,
          timestamp: new Date().toLocaleString(),
          type: "URL Scan",
          inputPreview: trimmed.slice(0, 90),
          result: data.result,
        };
        setHistory(saveScanRecord(record));
      }
    } catch {
      setUrlError("Network error checking this URL.");
    } finally {
      setUrlLoading(false);
    }
  }

  function downloadReport(record: ScanRecord) {
    const blob = new Blob([JSON.stringify(record, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `veylora-report-${record.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleSavePrefs(e: React.FormEvent) {
    e.preventDefault();
    saveUserPrefs(prefs);
    setPrefsSaved(true);
    setTimeout(() => setPrefsSaved(false), 2500);
  }

  const navItems: { id: Exclude<AppView, "landing">; label: string; icon: React.ElementType }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "analyser", label: "Message Analyser", icon: MessageSquare },
    { id: "url-checker", label: "URL Checker", icon: Link2 },
    { id: "threat-analysis", label: "Threat Analysis", icon: Radar },
    { id: "reports", label: "Reports & History", icon: FileText },
    { id: "settings", label: "Settings", icon: SettingsIcon },
  ];

  // Donut chart proportions (real user data when available, zero-state ring otherwise)
  const donutTotal = Math.max(1, stats.total);
  const malPct = stats.total > 0 ? Math.round((stats.malicious / donutTotal) * 100) : 0;
  const susPct = stats.total > 0 ? Math.round((stats.suspicious / donutTotal) * 100) : 0;
  const safePct = stats.total > 0 ? Math.max(0, 100 - malPct - susPct) : 100;

  return (
    <div className="flex min-h-screen bg-[#090909] text-[#F5F0F1]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Persistent Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col justify-between border-r border-[#34252B] bg-[#0D0709] p-4 transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="flex items-center justify-between border-b border-[#34252B] pb-4">
            <button type="button" onClick={() => onNavigate("landing")} className="text-left">
              <VeyloraLogo compact />
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded p-1 text-[#F5F0F1]/60 lg:hidden"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="mt-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                    isActive
                      ? "border border-[#B51235]/50 bg-[#650D20]/45 text-[#F5F0F1]"
                      : "border border-transparent text-[#F5F0F1]/65 hover:bg-[#181316] hover:text-[#F5F0F1]"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isActive ? "text-[#E11D3F]" : "text-[#F5F0F1]/55"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3">
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/25 p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
              Security Status
            </div>
            <div className="mt-0.5 text-[11px] text-emerald-200/75">Protected • Guardrails On</div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("landing")}
            className="w-full rounded-lg border border-[#34252B] bg-[#181316] px-3 py-1.5 text-center text-[11px] font-medium text-[#F5F0F1]/75 transition-colors hover:border-[#B51235] hover:text-[#F5F0F1]"
          >
            ← Back to Landing Page
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact Top Bar */}
        <header className="flex h-14 items-center justify-between border-b border-[#34252B] bg-[#090909]/90 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-[#34252B] bg-[#181316] p-1.5 text-[#F5F0F1] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="text-xs font-medium text-[#F5F0F1]/70">
              Veylora Command Centre <span className="mx-1.5 text-[#34252B]">/</span>
              <span className="font-semibold text-[#F5F0F1]">
                {navItems.find((n) => n.id === activeView)?.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate("reports")}
              className="rounded-lg border border-[#34252B] bg-[#181316] p-1.5 text-[#F5F0F1]/70 hover:text-[#F5F0F1]"
              aria-label="View scan notifications"
            >
              <Bell className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("settings")}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E11D3F]/50 bg-[#650D20] text-xs font-bold text-[#F5F0F1]"
              title={prefs.displayName}
            >
              {prefs.displayName.charAt(0).toUpperCase()}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          {/* VIEW 1: DASHBOARD */}
          {activeView === "dashboard" && (
            <div className="mx-auto max-w-6xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-xl font-bold text-[#F5F0F1] sm:text-2xl">
                    Welcome back, {prefs.displayName}
                  </h1>
                  <p className="text-xs text-[#F5F0F1]/65">
                    {stats.total > 0
                      ? "Showing real-time metrics from your recorded Veylora AI scans."
                      : "No scans recorded yet — run a Message or URL scan to populate live telemetry."}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate("analyser")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#E11D3F] px-3.5 py-2 text-xs font-semibold text-[#F5F0F1] hover:bg-[#B51235]"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Analyse Message
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate("url-checker")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#34252B] bg-[#181316] px-3.5 py-2 text-xs font-semibold text-[#F5F0F1] hover:border-[#B51235]"
                  >
                    <Link2 className="h-3.5 w-3.5 text-[#E11D3F]" />
                    Check URL
                  </button>
                </div>
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="glass-panel rounded-xl p-4">
                  <div className="flex items-center justify-between text-xs text-[#F5F0F1]/65">
                    <span>Total Scans</span>
                    <Shield className="h-4 w-4 text-[#E11D3F]" />
                  </div>
                  <div className="font-display mt-2 text-2xl font-bold text-[#F5F0F1]">
                    {stats.total}
                  </div>
                </div>

                <div className="glass-panel rounded-xl p-4">
                  <div className="flex items-center justify-between text-xs text-[#F5F0F1]/65">
                    <span>Threats Detected</span>
                    <AlertTriangle className="h-4 w-4 text-amber-400" />
                  </div>
                  <div className="font-display mt-2 text-2xl font-bold text-[#E11D3F]">
                    {stats.malicious + stats.suspicious}
                  </div>
                </div>

                <div className="glass-panel rounded-xl p-4">
                  <div className="flex items-center justify-between text-xs text-[#F5F0F1]/65">
                    <span>Safe Results</span>
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  </div>
                  <div className="font-display mt-2 text-2xl font-bold text-emerald-400">
                    {stats.safe}
                  </div>
                </div>

                <div className="glass-panel rounded-xl p-4">
                  <div className="flex items-center justify-between text-xs text-[#F5F0F1]/65">
                    <span>Safe Ratio</span>
                    <Activity className="h-4 w-4 text-[#E11D3F]" />
                  </div>
                  <div className="font-display mt-2 text-2xl font-bold text-[#F5F0F1]">
                    {stats.protectionRate}%
                  </div>
                </div>
              </div>

              {/* Threat Overview + Security Analytics Charts */}
              <div className="grid gap-4 lg:grid-cols-12">
                <div className="glass-panel rounded-xl p-5 lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-sm font-bold text-[#F5F0F1]">Threat Overview</h2>
                    <span className="text-[10px] text-[#F5F0F1]/50 uppercase">
                      {stats.total > 0 ? "Session Data" : "Awaiting Scans"}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center gap-6">
                    <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
                      <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="38" fill="none" stroke="#24181D" strokeWidth="10" />
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="none"
                          stroke="#22C55E"
                          strokeWidth="10"
                          strokeDasharray={`${(safePct / 100) * 238.76} 238.76`}
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="none"
                          stroke="#F59E0B"
                          strokeWidth="10"
                          strokeDasharray={`${(susPct / 100) * 238.76} 238.76`}
                          strokeDashoffset={-((safePct / 100) * 238.76)}
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="none"
                          stroke="#E11D3F"
                          strokeWidth="10"
                          strokeDasharray={`${(malPct / 100) * 238.76} 238.76`}
                          strokeDashoffset={-(((safePct + susPct) / 100) * 238.76)}
                        />
                      </svg>
                      <div className="absolute text-center">
                        <div className="font-display text-xl font-bold text-[#F5F0F1]">
                          {stats.malicious + stats.suspicious}
                        </div>
                        <div className="text-[10px] text-[#F5F0F1]/55">Threats</div>
                      </div>
                    </div>

                    <div className="flex-1 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-[#F5F0F1]/80">
                          <span className="h-2 w-2 rounded-full bg-[#E11D3F]" /> Malicious
                        </span>
                        <span className="font-semibold text-[#F5F0F1]">{stats.malicious}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-[#F5F0F1]/80">
                          <span className="h-2 w-2 rounded-full bg-amber-400" /> Suspicious
                        </span>
                        <span className="font-semibold text-[#F5F0F1]">{stats.suspicious}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-[#F5F0F1]/80">
                          <span className="h-2 w-2 rounded-full bg-emerald-400" /> Safe
                        </span>
                        <span className="font-semibold text-[#F5F0F1]">{stats.safe}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="glass-panel rounded-xl p-5 lg:col-span-7">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-sm font-bold text-[#F5F0F1]">
                      Risk Trend Visualization
                    </h2>
                    <div className="flex rounded-md border border-[#34252B] bg-[#090909] p-0.5 text-[10px]">
                      {(["7D", "30D", "90D"] as const).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setChartRange(r)}
                          className={`rounded px-2 py-0.5 font-semibold ${
                            chartRange === r ? "bg-[#E11D3F] text-[#F5F0F1]" : "text-[#F5F0F1]/55"
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Clean SVG Area Chart */}
                  <div className="mt-4 h-36 w-full">
                    <svg viewBox="0 0 400 110" className="h-full w-full" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="areaCrimson" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#E11D3F" stopOpacity="0.45" />
                          <stop offset="100%" stopColor="#E11D3F" stopOpacity="0.02" />
                        </linearGradient>
                      </defs>
                      <line x1="0" y1="25" x2="400" y2="25" stroke="#34252B" strokeDasharray="3 3" />
                      <line x1="0" y1="60" x2="400" y2="60" stroke="#34252B" strokeDasharray="3 3" />
                      <line x1="0" y1="95" x2="400" y2="95" stroke="#34252B" />
                      {history.length > 0 ? (
                        <>
                          <path
                            d={`M 0 ${95 - Math.min(80, (history[0]?.result.riskScore || 20) * 0.8)} ${history
                              .slice(0, 8)
                              .reverse()
                              .map((h, i, arr) => {
                                const x = arr.length > 1 ? (i / (arr.length - 1)) * 400 : 400;
                                const y = 95 - h.result.riskScore * 0.8;
                                return `L ${x} ${y}`;
                              })
                              .join(" ")} L 400 95 L 0 95 Z`}
                            fill="url(#areaCrimson)"
                          />
                          <polyline
                            fill="none"
                            stroke="#E11D3F"
                            strokeWidth="2.5"
                            points={history
                              .slice(0, 8)
                              .reverse()
                              .map((h, i, arr) => {
                                const x = arr.length > 1 ? (i / (arr.length - 1)) * 400 : 200;
                                const y = 95 - h.result.riskScore * 0.8;
                                return `${x},${y}`;
                              })
                              .join(" ")}
                          />
                        </>
                      ) : (
                        <text x="200" y="56" textAnchor="middle" fill="#F5F0F1" fillOpacity="0.4" fontSize="11">
                          Run scans in Analyser or URL Checker to plot live risk scores ({chartRange})
                        </text>
                      )}
                    </svg>
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="glass-panel rounded-xl p-5">
                <div className="flex items-center justify-between border-b border-[#34252B] pb-3">
                  <h2 className="font-display text-sm font-bold text-[#F5F0F1]">Recent Activity</h2>
                  <button
                    type="button"
                    onClick={() => onNavigate("reports")}
                    className="text-xs font-semibold text-[#E11D3F] hover:underline"
                  >
                    View All →
                  </button>
                </div>
                {history.length > 0 ? (
                  <div className="mt-3 divide-y divide-[#34252B]/60">
                    {history.slice(0, 4).map((item) => {
                      const label = riskToSemanticLabel(item.result.riskLevel);
                      const badge =
                        label === "Malicious"
                          ? "bg-[#650D20]/60 text-[#F5F0F1] border-[#E11D3F]/50"
                          : label === "Suspicious"
                            ? "bg-amber-950/60 text-amber-200 border-amber-500/40"
                            : "bg-emerald-950/60 text-emerald-200 border-emerald-500/40";
                      return (
                        <div key={item.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                          <div className="min-w-0">
                            <div className="font-semibold text-[#F5F0F1]">{item.type}</div>
                            <div className="truncate text-[#F5F0F1]/60">{item.inputPreview}</div>
                          </div>
                          <div className="flex shrink-0 items-center gap-3">
                            <span className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${badge}`}>
                              {label} ({item.result.riskScore})
                            </span>
                            <button
                              type="button"
                              onClick={() => setSelectedRecord(item)}
                              className="text-[#E11D3F] hover:underline"
                            >
                              View
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-[#F5F0F1]/55">
                    No scan history yet. Try analysing a sample SMS or URL to see live results here.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* VIEW 2: AI MESSAGE ANALYSER */}
          {activeView === "analyser" && (
            <div className="mx-auto max-w-5xl space-y-5">
              <div>
                <h1 className="font-display text-xl font-bold text-[#F5F0F1] sm:text-2xl">
                  AI Message Analyser
                </h1>
                <p className="text-xs text-[#F5F0F1]/65">
                  Paste any SMS, WhatsApp message, or email to inspect for scams and manipulation tactics.
                </p>
              </div>

              <div className="grid gap-5 lg:grid-cols-12">
                <div className="glass-panel rounded-xl p-5 lg:col-span-8">
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {TEXT_SAMPLES.map((s) => (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() => {
                          setMessageText(s.text);
                          setTextError(null);
                        }}
                        className="rounded border border-[#34252B] bg-[#090909] px-2.5 py-1 text-[11px] font-medium text-[#F5F0F1]/75 hover:border-[#E11D3F] hover:text-[#F5F0F1]"
                      >
                        Try: {s.label}
                      </button>
                    ))}
                  </div>

                  <form onSubmit={runTextScan} className="space-y-3">
                    <div className="relative">
                      <textarea
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        rows={6}
                        maxLength={5000}
                        placeholder="Enter message here..."
                        aria-label="Message text to analyse"
                        className="w-full rounded-lg border border-[#34252B] bg-[#090909] p-3.5 text-sm text-[#F5F0F1] placeholder:text-[#F5F0F1]/35 focus:border-[#E11D3F] focus:outline-none"
                      />
                      <span className="absolute right-3 bottom-2.5 text-[10px] text-[#F5F0F1]/45">
                        {messageText.length} / 5000
                      </span>
                    </div>

                    {textError && (
                      <div className="flex items-center gap-2 rounded-lg border border-[#E11D3F]/60 bg-[#650D20]/40 p-2.5 text-xs text-[#F5F0F1]">
                        <AlertTriangle className="h-4 w-4 shrink-0 text-[#E11D3F]" />
                        <span>{textError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={textLoading}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#E11D3F] px-5 py-2.5 text-sm font-semibold text-[#F5F0F1] hover:bg-[#B51235] disabled:opacity-60"
                    >
                      {textLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Analysing Message...
                        </>
                      ) : (
                        <>
                          Analyse Message <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#34252B] pt-3 text-[11px] text-[#F5F0F1]/60">
                    <span>Detects:</span>
                    {["Bank / KYC", "Digital Arrest", "Courier Scams", "Job Traps", "Phishing"].map((tag) => (
                      <span key={tag} className="rounded bg-[#19070D] px-2 py-0.5 text-[#F5F0F1]/85">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="glass-panel-crimson flex flex-col justify-between rounded-xl p-5 lg:col-span-4">
                  <div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E11D3F]/40 bg-[#650D20]/50">
                      <AlertTriangle className="h-5 w-5 text-[#E11D3F]" />
                    </div>
                    <h2 className="font-display mt-4 text-lg font-bold text-[#F5F0F1]">Stay Alert</h2>
                    <p className="mt-2 text-xs leading-relaxed text-[#F5F0F1]/70">
                      Think before you click, share an OTP, or reply. Scammers create artificial
                      urgency and impersonate banks or police.
                    </p>
                  </div>
                  <div className="mt-4 border-t border-[#34252B] pt-3 text-[11px] text-[#F5F0F1]/55">
                    Protected against prompt injection inside suspicious messages.
                  </div>
                </div>
              </div>

              {textResult && <ThreatResultCard result={textResult} sourceLabel="Message Scan" />}
            </div>
          )}

          {/* VIEW 3: URL SECURITY CHECKER */}
          {activeView === "url-checker" && (
            <div className="mx-auto max-w-5xl space-y-5">
              <div>
                <h1 className="font-display text-xl font-bold text-[#F5F0F1] sm:text-2xl">
                  URL Security Checker
                </h1>
                <p className="text-xs text-[#F5F0F1]/65">
                  Check if a website link is safe or suspicious without opening the page.
                </p>
              </div>

              <div className="grid gap-5 lg:grid-cols-12">
                <div className="glass-panel rounded-xl p-5 lg:col-span-8">
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {URL_SAMPLES.map((s) => (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() => {
                          setUrlInput(s.url);
                          setUrlError(null);
                        }}
                        className="rounded border border-[#34252B] bg-[#090909] px-2.5 py-1 text-[11px] font-medium text-[#F5F0F1]/75 hover:border-[#E11D3F] hover:text-[#F5F0F1]"
                      >
                        Try: {s.label}
                      </button>
                    ))}
                  </div>

                  <form onSubmit={runUrlScan} className="flex flex-col gap-3 sm:flex-row">
                    <input
                      type="text"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      maxLength={2048}
                      placeholder="Enter URL (e.g. https://example.com)"
                      aria-label="Website URL to check"
                      className="flex-1 rounded-lg border border-[#34252B] bg-[#090909] px-3.5 py-2.5 text-sm text-[#F5F0F1] placeholder:text-[#F5F0F1]/35 focus:border-[#E11D3F] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={urlLoading}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E11D3F] px-5 py-2.5 text-sm font-semibold text-[#F5F0F1] hover:bg-[#B51235] disabled:opacity-60"
                    >
                      {urlLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" /> Checking...
                        </>
                      ) : (
                        <>
                          Check URL <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>

                  {urlError && (
                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-[#E11D3F]/60 bg-[#650D20]/40 p-2.5 text-xs text-[#F5F0F1]">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-[#E11D3F]" />
                      <span>{urlError}</span>
                    </div>
                  )}

                  <div className="mt-5 rounded-lg border border-[#34252B] bg-[#090909]/80 p-4 text-xs text-[#F5F0F1]/75">
                    <div className="font-semibold text-[#F5F0F1]">SSRF-Safe URL Inspection</div>
                    <p className="mt-1">
                      Veylora AI blocks private/local IP addresses and inspects domain typosquatting,
                      punycode, URL shorteners, and high-risk TLDs without fetching unknown webpages.
                    </p>
                  </div>
                </div>

                <div className="glass-panel-crimson flex flex-col items-center justify-center rounded-xl p-5 text-center lg:col-span-4">
                  <div className="relative flex h-28 w-28 items-center justify-center">
                    <div className="animate-radar absolute inset-0 rounded-full border border-dashed border-[#E11D3F]/45" />
                    <GlobeLock className="h-10 w-10 text-[#E11D3F]" />
                  </div>
                  <div className="font-display mt-3 text-sm font-bold text-[#F5F0F1]">URL Safety</div>
                  <p className="mt-1 text-xs text-[#F5F0F1]/60">
                    Enter a URL to analyse its risk profile.
                  </p>
                </div>
              </div>

              {urlResult && <ThreatResultCard result={urlResult} sourceLabel="URL Scan" />}
            </div>
          )}

          {/* VIEW 4: THREAT ANALYSIS (RADAR) */}
          {activeView === "threat-analysis" && (
            <div className="mx-auto max-w-5xl space-y-5">
              <div>
                <h1 className="font-display text-xl font-bold text-[#F5F0F1] sm:text-2xl">
                  Threat Analysis
                </h1>
                <p className="text-xs text-[#F5F0F1]/65">
                  Deep threat-category breakdown across your recorded scans.
                </p>
              </div>

              <div className="grid gap-5 lg:grid-cols-12">
                <div className="glass-panel-crimson flex flex-col items-center justify-center rounded-xl p-6 lg:col-span-5">
                  <div className="relative flex h-48 w-48 items-center justify-center">
                    <div className="absolute inset-0 rounded-full border border-[#34252B]" />
                    <div className="absolute inset-6 rounded-full border border-[#650D20]" />
                    <div className="absolute inset-12 rounded-full border border-[#B51235]/50" />
                    <div className="animate-radar absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,rgba(225,29,63,0.28),transparent_35%)]" />
                    <div className="relative flex h-12 w-12 items-center justify-center rounded-full border border-[#E11D3F] bg-[#19070D]">
                      <ShieldAlert className="h-5 w-5 text-[#E11D3F]" />
                    </div>
                  </div>
                  <div className="mt-3 text-xs font-semibold tracking-wider text-[#F5F0F1]/75 uppercase">
                    {history.length > 0 ? `${history.length} Scans Indexed` : "Radar Ready"}
                  </div>
                </div>

                <div className="glass-panel flex flex-col justify-between rounded-xl p-6 lg:col-span-7">
                  <div>
                    <h2 className="font-display text-base font-bold text-[#F5F0F1]">
                      Risk Categories
                    </h2>
                    <div className="mt-4 space-y-3.5 text-xs">
                      {[
                        {
                          label: "Malicious / High-Risk Threats",
                          pct: stats.total > 0 ? Math.round((stats.malicious / stats.total) * 100) : 0,
                          color: "bg-[#E11D3F]",
                        },
                        {
                          label: "Suspicious Activity",
                          pct: stats.total > 0 ? Math.round((stats.suspicious / stats.total) * 100) : 0,
                          color: "bg-amber-400",
                        },
                        {
                          label: "Verified Safe / Low Risk",
                          pct: stats.total > 0 ? Math.round((stats.safe / stats.total) * 100) : 0,
                          color: "bg-emerald-400",
                        },
                      ].map((bar) => (
                        <div key={bar.label}>
                          <div className="flex justify-between text-[#F5F0F1]/80">
                            <span>{bar.label}</span>
                            <span className="font-semibold">{bar.pct}%</span>
                          </div>
                          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#24181D]">
                            <div
                              className={`h-full rounded-full ${bar.color} transition-all duration-500`}
                              style={{ width: `${bar.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigate("analyser")}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#E11D3F] px-4 py-2 text-xs font-semibold text-[#F5F0F1] hover:bg-[#B51235]"
                    >
                      Run Message Analysis <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate("url-checker")}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#34252B] bg-[#090909] px-4 py-2 text-xs font-semibold text-[#F5F0F1] hover:border-[#B51235]"
                    >
                      Run URL Check
                    </button>
                  </div>
                </div>
              </div>

              {history[0] && (
                <ThreatResultCard
                  result={history[0].result}
                  sourceLabel={`Latest Scan (${history[0].type})`}
                />
              )}
            </div>
          )}

          {/* VIEW 5: REPORTS & HISTORY */}
          {activeView === "reports" && (
            <div className="mx-auto max-w-5xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-display text-xl font-bold text-[#F5F0F1] sm:text-2xl">
                    Reports &amp; History
                  </h1>
                  <p className="text-xs text-[#F5F0F1]/65">
                    Search, inspect, and export your past scan reports.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="absolute top-2.5 left-2.5 h-3.5 w-3.5 text-[#F5F0F1]/45" />
                    <input
                      type="text"
                      value={reportSearch}
                      onChange={(e) => setReportSearch(e.target.value)}
                      placeholder="Search reports..."
                      className="rounded-lg border border-[#34252B] bg-[#181316] py-1.5 pr-3 pl-8 text-xs text-[#F5F0F1] placeholder:text-[#F5F0F1]/40 focus:border-[#E11D3F] focus:outline-none"
                    />
                  </div>
                  <select
                    value={reportFilter}
                    onChange={(e) =>
                      setReportFilter(e.target.value as "ALL" | "Malicious" | "Suspicious" | "Safe")
                    }
                    aria-label="Filter reports by risk"
                    className="rounded-lg border border-[#34252B] bg-[#181316] px-2.5 py-1.5 text-xs text-[#F5F0F1] focus:border-[#E11D3F] focus:outline-none"
                  >
                    <option value="ALL">All Results</option>
                    <option value="Malicious">Malicious</option>
                    <option value="Suspicious">Suspicious</option>
                    <option value="Safe">Safe</option>
                  </select>
                </div>
              </div>

              <div className="glass-panel overflow-hidden rounded-xl">
                {filteredReports.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#34252B] bg-[#090909]/70 text-[11px] text-[#F5F0F1]/60 uppercase">
                        <tr>
                          <th className="px-4 py-3">Date &amp; Time</th>
                          <th className="px-4 py-3">Type</th>
                          <th className="px-4 py-3">Preview</th>
                          <th className="px-4 py-3">Result</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#34252B]/60">
                        {filteredReports.map((item) => {
                          const label = riskToSemanticLabel(item.result.riskLevel);
                          const badge =
                            label === "Malicious"
                              ? "bg-[#650D20]/60 text-[#F5F0F1] border-[#E11D3F]/50"
                              : label === "Suspicious"
                                ? "bg-amber-950/60 text-amber-200 border-amber-500/40"
                                : "bg-emerald-950/60 text-emerald-200 border-emerald-500/40";
                          return (
                            <tr key={item.id} className="hover:bg-[#19070D]/40">
                              <td className="px-4 py-3 whitespace-nowrap text-[#F5F0F1]/75">
                                {item.timestamp}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap font-medium text-[#F5F0F1]">
                                {item.type}
                              </td>
                              <td className="max-w-xs truncate px-4 py-3 text-[#F5F0F1]/65">
                                {item.inputPreview}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <span className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${badge}`}>
                                  {label} ({item.result.riskScore})
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => setSelectedRecord(item)}
                                  className="mr-3 inline-flex items-center gap-1 text-[#E11D3F] hover:underline"
                                >
                                  <Eye className="h-3.5 w-3.5" /> View
                                </button>
                                <button
                                  type="button"
                                  onClick={() => downloadReport(item)}
                                  className="inline-flex items-center gap-1 text-[#F5F0F1]/75 hover:text-[#F5F0F1]"
                                  title="Download JSON Report"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-8 text-center text-xs text-[#F5F0F1]/60">
                    <History className="mx-auto mb-2 h-6 w-6 text-[#E11D3F]/70" />
                    No matching scan reports found. Run a Message or URL scan to create reports.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW 6: SETTINGS */}
          {activeView === "settings" && (
            <div className="mx-auto max-w-4xl space-y-5">
              <div>
                <h1 className="font-display text-xl font-bold text-[#F5F0F1] sm:text-2xl">
                  Settings
                </h1>
                <p className="text-xs text-[#F5F0F1]/65">
                  Manage your profile, notification alerts, and security preferences.
                </p>
              </div>

              <div className="flex gap-2 border-b border-[#34252B] pb-2 text-xs font-medium">
                {(["profile", "notifications", "security"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSettingsTab(tab)}
                    className={`rounded-md px-3 py-1.5 capitalize ${
                      settingsTab === tab
                        ? "bg-[#650D20]/60 text-[#F5F0F1]"
                        : "text-[#F5F0F1]/60 hover:text-[#F5F0F1]"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSavePrefs} className="glass-panel space-y-5 rounded-xl p-6">
                {settingsTab === "profile" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-[#F5F0F1]/75">
                        Display Name
                      </label>
                      <input
                        type="text"
                        value={prefs.displayName}
                        onChange={(e) => setPrefs({ ...prefs, displayName: e.target.value })}
                        className="mt-1.5 w-full rounded-lg border border-[#34252B] bg-[#090909] px-3 py-2 text-sm text-[#F5F0F1] focus:border-[#E11D3F] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#F5F0F1]/75">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={prefs.email}
                        onChange={(e) => setPrefs({ ...prefs, email: e.target.value })}
                        className="mt-1.5 w-full rounded-lg border border-[#34252B] bg-[#090909] px-3 py-2 text-sm text-[#F5F0F1] focus:border-[#E11D3F] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {settingsTab === "notifications" && (
                  <div className="space-y-3">
                    {(
                      [
                        { key: "emailNotifications", label: "Email Notifications" },
                        { key: "securityAlerts", label: "High-Risk Security Alerts" },
                        { key: "scanReports", label: "Downloadable Scan Reports" },
                      ] as const
                    ).map((item) => (
                      <label
                        key={item.key}
                        className="flex cursor-pointer items-center justify-between rounded-lg border border-[#34252B] bg-[#090909]/70 px-4 py-3 text-xs"
                      >
                        <span className="font-medium text-[#F5F0F1]">{item.label}</span>
                        <input
                          type="checkbox"
                          checked={prefs[item.key]}
                          onChange={(e) => setPrefs({ ...prefs, [item.key]: e.target.checked })}
                          className="h-4 w-4 accent-[#E11D3F]"
                        />
                      </label>
                    ))}
                  </div>
                )}

                {settingsTab === "security" && (
                  <div className="space-y-4">
                    <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#34252B] bg-[#090909]/70 px-4 py-3 text-xs">
                      <span className="font-medium text-[#F5F0F1]">
                        Auto-save scans to local browser history
                      </span>
                      <input
                        type="checkbox"
                        checked={prefs.autoSaveHistory}
                        onChange={(e) => setPrefs({ ...prefs, autoSaveHistory: e.target.checked })}
                        className="h-4 w-4 accent-[#E11D3F]"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        clearScanHistory();
                        setHistory([]);
                      }}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#E11D3F]/50 bg-[#650D20]/40 px-3.5 py-2 text-xs font-semibold text-[#F5F0F1] hover:bg-[#650D20]"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[#E11D3F]" />
                      Clear Local Scan History
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-[#34252B] pt-4">
                  <span className="text-xs text-emerald-400">
                    {prefsSaved ? (
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Preferences saved
                      </span>
                    ) : null}
                  </span>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#E11D3F] px-4 py-2 text-xs font-semibold text-[#F5F0F1] hover:bg-[#B51235]"
                  >
                    Save Preferences
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Report Detail Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-[#34252B] bg-[#090909] p-4 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="text-xs text-[#F5F0F1]/65">{selectedRecord.timestamp}</div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="rounded-lg border border-[#34252B] bg-[#181316] p-1.5 text-[#F5F0F1]"
                aria-label="Close report modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ThreatResultCard result={selectedRecord.result} sourceLabel={selectedRecord.type} />
          </div>
        </div>
      )}
    </div>
  );
}
