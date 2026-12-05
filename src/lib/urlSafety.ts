export interface UrlInspectionReport {
  valid: boolean;
  error?: string;
  blockedPrivateNetwork?: boolean;
  normalizedUrl: string;
  hostname: string;
  protocol: string;
  riskScore: number;
  category: string;
  suspiciousPhrases: string[];
  indicators: string[];
  manipulationTactics: string[];
}

const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^0\.0\.0\.0$/,
  /^::1$/,
  /^\[::1\]$/,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^fc00:/i,
  /^fd[0-9a-f]{2}:/i,
  /^fe80:/i,
  /\.local$/i,
  /\.internal$/i,
  /\.localhost$/i,
];

const SHORTENER_DOMAINS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "cutt.ly",
  "rb.gy",
  "is.gd",
  "shorturl.at",
  "ow.ly",
  "goo.gl",
  "tiny.cc",
]);

const HIGH_RISK_TLDS = [
  ".tk",
  ".ml",
  ".ga",
  ".cf",
  ".gq",
  ".xyz",
  ".top",
  ".click",
  ".loan",
  ".buzz",
  ".icu",
  ".vip",
  ".work",
  ".support",
  ".verify",
];

const IMPERSONATED_BRANDS = [
  "sbi",
  "hdfc",
  "icici",
  "axis",
  "kotak",
  "pnb",
  "rbi",
  "paytm",
  "phonepe",
  "gpay",
  "googlepay",
  "upi",
  "npci",
  "uidai",
  "aadhaar",
  "epfo",
  "incometax",
  "indiapost",
  "bluedart",
  "delhivery",
  "dtdc",
  "fedex",
  "dhl",
  "amazon",
  "flipkart",
  "trai",
  "cbi",
  "police",
  "customs",
  "bank",
];

const SUSPICIOUS_PATH_KEYWORDS = [
  "kyc",
  "verify",
  "verification",
  "update",
  "unlock",
  "unblock",
  "suspended",
  "frozen",
  "login",
  "signin",
  "otp",
  "pan",
  "aadhaar",
  "refund",
  "claim",
  "reward",
  "prize",
  "parcel",
  "customs",
  "delivery",
  "apk",
  "install",
  "wallet",
  "job",
  "task",
];

export function inspectUrlSafely(rawInput: string): UrlInspectionReport {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      valid: false,
      error: "Please enter a website URL to check.",
      normalizedUrl: "",
      hostname: "",
      protocol: "",
      riskScore: 0,
      category: "Invalid Input",
      suspiciousPhrases: [],
      indicators: [],
      manipulationTactics: [],
    };
  }

  if (trimmed.length > 2048) {
    return {
      valid: false,
      error: "The URL is too long (maximum 2048 characters).",
      normalizedUrl: "",
      hostname: "",
      protocol: "",
      riskScore: 0,
      category: "Invalid Input",
      suspiciousPhrases: [],
      indicators: [],
      manipulationTactics: [],
    };
  }

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("file:") ||
    lower.startsWith("vbscript:")
  ) {
    return {
      valid: false,
      error: "Unsafe URL scheme detected. Only http:// and https:// links can be checked.",
      normalizedUrl: trimmed,
      hostname: "",
      protocol: lower.split(":")[0] || "",
      riskScore: 95,
      category: "Fake Website / Malicious Link",
      suspiciousPhrases: [trimmed.slice(0, 80)],
      indicators: ["Uses a dangerous non-web URL scheme"],
      manipulationTactics: ["Technical Deception"],
    };
  }

  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    return {
      valid: false,
      error: "That does not look like a valid website address. Example: https://example.com",
      normalizedUrl: "",
      hostname: "",
      protocol: "",
      riskScore: 0,
      category: "Invalid Input",
      suspiciousPhrases: [],
      indicators: [],
      manipulationTactics: [],
    };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      valid: false,
      error: "Only http:// and https:// website links are supported.",
      normalizedUrl: "",
      hostname: "",
      protocol: parsed.protocol,
      riskScore: 0,
      category: "Invalid Input",
      suspiciousPhrases: [],
      indicators: [],
      manipulationTactics: [],
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!hostname || !hostname.includes(".")) {
    // Allow checking if it's localhost to explicitly block SSRF
    if (PRIVATE_HOST_PATTERNS.some((re) => re.test(hostname))) {
      return {
        valid: false,
        blockedPrivateNetwork: true,
        error: "Private or local network addresses cannot be scanned for security reasons.",
        normalizedUrl: parsed.toString(),
        hostname,
        protocol: parsed.protocol,
        riskScore: 0,
        category: "Blocked Private Network",
        suspiciousPhrases: [],
        indicators: [],
        manipulationTactics: [],
      };
    }

    return {
      valid: false,
      error: "Please enter a complete domain name (for example, https://example.com).",
      normalizedUrl: "",
      hostname,
      protocol: parsed.protocol,
      riskScore: 0,
      category: "Invalid Input",
      suspiciousPhrases: [],
      indicators: [],
      manipulationTactics: [],
    };
  }

  if (PRIVATE_HOST_PATTERNS.some((re) => re.test(hostname))) {
    return {
      valid: false,
      blockedPrivateNetwork: true,
      error: "Private, internal, or local network addresses are blocked to protect against SSRF.",
      normalizedUrl: parsed.toString(),
      hostname,
      protocol: parsed.protocol,
      riskScore: 0,
      category: "Blocked Private Network",
      suspiciousPhrases: [],
      indicators: [],
      manipulationTactics: [],
    };
  }

  let score = 8;
  const suspiciousPhrases: string[] = [];
  const indicators: string[] = [];
  const tactics: Set<string> = new Set();
  let category = "Website Link Check";

  // 1. Credentials in URL (@ trick)
  if (parsed.username || parsed.password || trimmed.includes("@")) {
    score += 35;
    indicators.push("Contains '@' or embedded credentials, a common phishing trick to hide the real destination.");
    suspiciousPhrases.push(`${parsed.username || "user"}@${hostname}`);
    tactics.add("Deception");
  }

  // 2. IP literal hostname
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
    score += 35;
    indicators.push("Uses a raw IP address instead of a registered domain name.");
    suspiciousPhrases.push(hostname);
    tactics.add("Obfuscation");
  }

  // 3. Punycode / IDN homograph
  if (hostname.includes("xn--")) {
    score += 30;
    indicators.push("Uses Punycode (xn--), which can imitate official brand letters.");
    suspiciousPhrases.push(hostname);
    tactics.add("Brand Impersonation");
  }

  // 4. Non-HTTPS
  if (parsed.protocol === "http:") {
    score += 15;
    indicators.push("Uses unencrypted HTTP instead of HTTPS.");
    suspiciousPhrases.push("http://");
  }

  // 5. URL shortener
  if (SHORTENER_DOMAINS.has(hostname)) {
    score += 35;
    indicators.push(`Uses a URL shortener (${hostname}) that hides the true destination website.`);
    suspiciousPhrases.push(hostname);
    tactics.add("Hidden Destination");
    category = "SMS & WhatsApp Scam";
  }

  // 6. High-risk TLD
  const matchedTld = HIGH_RISK_TLDS.find((tld) => hostname.endsWith(tld));
  if (matchedTld) {
    score += 22;
    indicators.push(`Uses a high-risk or commonly abused top-level domain (${matchedTld}).`);
    suspiciousPhrases.push(matchedTld);
  }

  // 7. Excessive subdomains or hyphens
  const labels = hostname.split(".");
  if (labels.length >= 4) {
    score += 18;
    indicators.push(`Has ${labels.length} domain segments, often used to make fake links look official.`);
    suspiciousPhrases.push(hostname);
  }
  if ((hostname.match(/-/g) || []).length >= 2) {
    score += 15;
    indicators.push("Domain contains multiple hyphens, a frequent pattern in lookalike scam sites.");
    suspiciousPhrases.push(hostname);
  }

  // 8. Brand impersonation check
  const matchedBrands = IMPERSONATED_BRANDS.filter((b) => hostname.includes(b));
  if (matchedBrands.length > 0) {
    score += 30;
    indicators.push(
      `Domain contains sensitive brand/institution term(s) (${matchedBrands.join(", ")}). Verify it matches the official website.`
    );
    suspiciousPhrases.push(...matchedBrands.slice(0, 3));
    tactics.add("Authority / Brand Impersonation");
    if (matchedBrands.some((b) => ["sbi", "hdfc", "icici", "axis", "kotak", "pnb", "rbi", "paytm", "phonepe", "gpay", "upi", "bank"].includes(b))) {
      category = "Bank / KYC Scam";
    } else if (matchedBrands.some((b) => ["indiapost", "bluedart", "delhivery", "dtdc", "fedex", "dhl"].includes(b))) {
      category = "Courier & Parcel Scam";
    } else if (matchedBrands.some((b) => ["cbi", "police", "trai", "customs"].includes(b))) {
      category = "Digital Arrest / Fake Police Impersonation";
    } else {
      category = "Fake Website / Phishing";
    }
  }

  // 9. Suspicious path/query keywords
  const pathAndQuery = `${parsed.pathname}${parsed.search}`.toLowerCase();
  const matchedPathWords = SUSPICIOUS_PATH_KEYWORDS.filter((kw) => pathAndQuery.includes(kw));
  if (matchedPathWords.length > 0) {
    score += Math.min(30, matchedPathWords.length * 12);
    indicators.push(`Link path includes high-risk action words: ${matchedPathWords.slice(0, 5).join(", ")}.`);
    suspiciousPhrases.push(...matchedPathWords.slice(0, 4));
    tactics.add("Urgency / Action Bait");
    if (category === "Website Link Check") {
      category = "Fake Website / Phishing";
    }
  }

  // 10. Executable / APK download
  if (/\.(apk|exe|bat|scr|msi|zip)$/i.test(parsed.pathname)) {
    score += 35;
    indicators.push("Link points directly to a downloadable app or executable file (.apk/.exe).");
    suspiciousPhrases.push(parsed.pathname.slice(-20));
    tactics.add("Malware / App Installation");
  }

  const finalScore = Math.min(99, Math.max(5, score));

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
    hostname,
    protocol: parsed.protocol,
    riskScore: finalScore,
    category,
    suspiciousPhrases: Array.from(new Set(suspiciousPhrases)).slice(0, 8),
    indicators: Array.from(new Set(indicators)).slice(0, 8),
    manipulationTactics: Array.from(tactics).slice(0, 6),
  };
}
