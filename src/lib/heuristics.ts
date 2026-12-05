import { AnalysisResult, scoreToRiskLevel } from "./types";
import { UrlInspectionReport } from "./urlSafety";

interface PatternRule {
  pattern: RegExp;
  weight: number;
  category: string;
  tactic?: string;
  indicator: string;
}

const TEXT_RULES: PatternRule[] = [
  // Bank & KYC
  {
    pattern: /\b(kyc|re-?kyc|pan\s*card|aadhaar|account\s*(?:will\s*be\s*)?(?:frozen|blocked|suspended|deactivated|closed)|debit\s*card\s*blocked)\b/i,
    weight: 30,
    category: "Bank / KYC Scam",
    tactic: "Fear",
    indicator: "Claims your bank account, card, or KYC will be frozen or blocked.",
  },
  {
    pattern: /\b(share|enter|send|verify|confirm)\s*(?:your\s*)?(otp|pin|cvv|password|mpin|upi\s*pin|netbanking)\b/i,
    weight: 38,
    category: "Bank / KYC Scam",
    tactic: "Authority",
    indicator: "Asks for confidential banking credentials (OTP, PIN, CVV, or password).",
  },
  // Digital Arrest / Fake Police / CBI
  {
    pattern: /\b(digital\s*arrest|arrest\s*warrant|cbi|ncb|ed\b|enforcement\s*directorate|narcotics|cyber\s*crime\s*police|trai|mumbai\s*police|delhi\s*police|supreme\s*court|money\s*laundering)\b/i,
    weight: 38,
    category: "Digital Arrest / Fake Police Impersonation",
    tactic: "Authority",
    indicator: "Impersonates police, CBI, TRAI, customs, or courts to intimidate you.",
  },
  {
    pattern: /\b(stay\s*on\s*(?:the\s*)?(?:video\s*)?call|skype|do\s*not\s*(?:disconnect|tell\s*anyone|inform\s*family)|keep\s*(?:this\s*)?confidential|under\s*surveillance|legal\s*action)\b/i,
    weight: 30,
    category: "Digital Arrest / Fake Police Impersonation",
    tactic: "Secrecy",
    indicator: "Demands secrecy, isolation, or staying on a video call under threat.",
  },
  // Courier & Parcel
  {
    pattern: /\b(parcel|courier|package|consignment|customs\s*(?:duty|clearance|fee)|india\s*post|bluedart|delhivery|fedex|dhl)\b/i,
    weight: 26,
    category: "Courier & Parcel Scam",
    tactic: "Urgency",
    indicator: "Mentions an undelivered parcel, courier, or customs fee.",
  },
  {
    pattern: /\b(incomplete\s*address|address\s*update|redelivery\s*fee|pay\s*(?:rs\.?|₹|\$)?\s*\d+\s*(?:for|to)\s*(?:delivery|customs|release))\b/i,
    weight: 26,
    category: "Courier & Parcel Scam",
    tactic: "Urgency",
    indicator: "Requests a small payment or link click to release or redeliver a parcel.",
  },
  // Job & Investment
  {
    pattern: /\b(work\s*from\s*home|part[-\s]*time\s*job|earn\s*(?:rs\.?|₹|\$)?\s*\d[\d,]*\s*(?:per\s*day|daily|weekly)|telegram\s*(?:task|group)|prepaid\s*task|guaranteed\s*returns|double\s*your\s*money|crypto\s*profit)\b/i,
    weight: 30,
    category: "Job & Investment Scam",
    tactic: "Greed / Too Good to Be True",
    indicator: "Promises easy daily income, Telegram tasks, or guaranteed investment returns.",
  },
  {
    pattern: /\b(registration\s*fee|joining\s*fee|security\s*deposit|processing\s*fee|pay\s*to\s*unlock\s*earnings)\b/i,
    weight: 28,
    category: "Job & Investment Scam",
    tactic: "Financial Lure",
    indicator: "Asks you to pay a fee upfront to get a job or withdraw earnings.",
  },
  // Urgency, Threats, Links, Lottery
  {
    pattern: /\b(urgent|immediately|within\s*\d+\s*(?:hours?|mins?|minutes?)|act\s*now|last\s*warning|final\s*notice|today\s*only|expires?\s*(?:today|soon))\b/i,
    weight: 20,
    category: "Pressure & Urgency Tactic",
    tactic: "Urgency",
    indicator: "Creates artificial time pressure to rush you into acting without checking.",
  },
  {
    pattern: /\b(congratulations|you\s*(?:have\s*)?won|lottery|lucky\s*draw|claim\s*(?:your\s*)?(?:prize|reward|cashback|gift))\b/i,
    weight: 28,
    category: "SMS & WhatsApp Scam",
    tactic: "Greed / Too Good to Be True",
    indicator: "Claims you won an unexpected prize, lottery, or reward.",
  },
  {
    pattern: /(https?:\/\/[^\s]+|bit\.ly\/[^\s]+|tinyurl\.com\/[^\s]+|cutt\.ly\/[^\s]+|\.apk\b)/i,
    weight: 20,
    category: "SMS & WhatsApp Scam",
    tactic: "Suspicious Link",
    indicator: "Includes a clickable link or app download inside an unsolicited message.",
  },
];

export function analyzeTextHeuristically(text: string): AnalysisResult {
  let score = 6;
  const suspiciousPhrases: string[] = [];
  const indicators: string[] = [];
  const tactics = new Set<string>();
  const categoryScores = new Map<string, number>();

  for (const rule of TEXT_RULES) {
    const match = text.match(rule.pattern);
    if (match) {
      score += rule.weight;
      if (match[0]) {
        suspiciousPhrases.push(match[0].trim());
      }
      indicators.push(rule.indicator);
      if (rule.tactic) tactics.add(rule.tactic);
      if (rule.category !== "Pressure & Urgency Tactic") {
        categoryScores.set(
          rule.category,
          (categoryScores.get(rule.category) || 0) + rule.weight
        );
      }
    }
  }

  const finalScore = Math.min(98, Math.max(5, score));
  const riskLevel = scoreToRiskLevel(finalScore);

  let topCategory = "Legitimate / Low Risk";
  let topCatScore = 0;
  for (const [cat, catScore] of categoryScores.entries()) {
    if (catScore > topCatScore) {
      topCatScore = catScore;
      topCategory = cat;
    }
  }
  if (topCategory === "Legitimate / Low Risk" && finalScore >= 30) {
    topCategory = "Suspicious Message";
  }

  let verdictHeadline = "No obvious scam signs found, but stay alert.";
  let explanation =
    "This message does not show common scam patterns such as urgent threats, fake authority claims, or requests for your OTP or money. Even so, always be careful if you do not recognize the sender.";
  let recommendedActions = [
    "If you know the sender personally, you can reply normally.",
    "Never share OTPs, bank PINs, or passwords with anyone, even if they seem familiar.",
    "If the message asks for money or urgent action later, verify by calling the person directly.",
  ];

  if (riskLevel === "CRITICAL" || riskLevel === "HIGH") {
    verdictHeadline = "This looks like a scam!";
    explanation = `This message shows strong warning signs of a ${topCategory}. Scammers often use ${
      tactics.size > 0 ? Array.from(tactics).join(", ").toLowerCase() : "pressure and deception"
    } to make you panic and act before checking.`;
    recommendedActions = [
      "Do not click any links, download files, or call phone numbers in this message.",
      "Never share your OTP, bank PIN, Aadhaar, PAN, or transfer any money.",
      "If it mentions a bank, courier, or police, open their official app or website yourself to check.",
      "Block the sender and report the message on cybercrime.gov.in or helpline 1930 (India).",
    ];
  } else if (riskLevel === "MEDIUM") {
    verdictHeadline = "Be cautious — some suspicious signs detected.";
    explanation =
      "This message contains elements commonly seen in scams, such as an unverified link, time pressure, or an unexpected request. Pause and double-check before taking any action.";
    recommendedActions = [
      "Do not click links or share personal details until you verify the sender independently.",
      "Contact the organization using an official phone number from their real website or card.",
      "Ask a trusted family member or friend if you are unsure.",
    ];
  }

  return {
    riskScore: finalScore,
    riskLevel,
    verdictHeadline,
    category: topCategory,
    explanation,
    suspiciousPhrases: Array.from(new Set(suspiciousPhrases)).slice(0, 8),
    indicators:
      indicators.length > 0
        ? Array.from(new Set(indicators)).slice(0, 8)
        : ["No common scam keywords, urgent threats, or credential requests detected."],
    manipulationTactics: Array.from(tactics).slice(0, 6),
    recommendedActions,
    uncertaintyNote:
      "Note: No automated tool can guarantee a message is 100% safe or 100% a scam. Always verify independently before acting.",
    analysisMode: "heuristic-fallback",
    inspectedContent: true,
  };
}

export function analyzeUrlHeuristically(report: UrlInspectionReport): AnalysisResult {
  const riskLevel = scoreToRiskLevel(report.riskScore);

  let verdictHeadline = "No obvious link red flags found, but stay alert.";
  let explanation = `We checked the structure of "${report.hostname}" without visiting the webpage. It does not show obvious phishing tricks like IP addresses or URL shorteners, though new or unknown websites can still be unsafe.`;
  let recommendedActions = [
    "Check the spelling of the website name letter by letter before entering any details.",
    "Never enter your bank password, OTP, or card details unless you navigated to the site yourself.",
    "When in doubt, search for the official website directly in your browser.",
  ];

  if (riskLevel === "CRITICAL" || riskLevel === "HIGH") {
    verdictHeadline = "Warning — this link looks risky!";
    explanation = `Our link check found strong warning signs in "${report.hostname}". Fake websites often copy trusted brand names or use shortened links to trick you into entering passwords, KYC details, or payments.`;
    recommendedActions = [
      "Do not open this link or enter any personal, banking, or OTP details.",
      "Close the message and visit the official website or app directly instead.",
      "If you already entered details on this site, contact your bank immediately to secure your account.",
    ];
  } else if (riskLevel === "MEDIUM") {
    verdictHeadline = "Be careful with this link.";
    explanation = `This website address (${report.hostname}) has some unusual signs. Because we only inspect the web address and do not load unknown pages, we cannot confirm what is on the site.`;
    recommendedActions = [
      "Verify the domain name carefully before clicking or signing in.",
      "Avoid downloading any files or apps (.apk) from unfamiliar links.",
      "Check with an official source or trusted family member first.",
    ];
  }

  return {
    riskScore: report.riskScore,
    riskLevel,
    verdictHeadline,
    category: report.category,
    explanation,
    suspiciousPhrases: report.suspiciousPhrases,
    indicators:
      report.indicators.length > 0
        ? report.indicators
        : ["Standard HTTPS domain structure observed; webpage content was not fetched."],
    manipulationTactics:
      report.manipulationTactics.length > 0
        ? report.manipulationTactics
        : ["Unverified External Link"],
    recommendedActions,
    uncertaintyNote:
      "Important: For your safety, Veylora AI checks the link structure only and does not open or read the webpage content. Never assume an unknown link is guaranteed safe.",
    analysisMode: "heuristic-fallback",
    inspectedContent: false,
  };
}
