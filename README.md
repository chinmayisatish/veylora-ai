# Veylora AI — AI-Powered Digital Scam & Fraud Shield

**See Through the Deception.**  
Veylora AI helps everyday users—including elderly and non-technical people—detect SMS, WhatsApp, email, and website link scams before they act.

## Features

- **Text Message Scam Analysis (`POST /api/analyze-text`)**: Detects Bank/KYC scams, Courier/Parcel scams, Digital Arrest & fake police/CBI impersonation, Job & Investment scams, and psychological manipulation tactics (urgency, fear, authority, secrecy).
- **Safe Website URL Check (`POST /api/analyze-url`)**: Inspects URL structure, brand impersonation, URL shorteners, punycode, and high-risk TLDs with SSRF protection (blocks private/local networks and never blindly fetches arbitrary URLs).
- **Clear, Plain-English Results**: Risk score (`0–100`), risk level (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`), exact suspicious phrases, manipulation tactics, practical safety recommendations, and transparent uncertainty notes.
- **Secure Server-Side Gemini Integration**: Reads `GEMINI_API_KEY` from server environment variables, validates AI JSON output with Zod, defends against prompt injection, rate-limits requests, and falls back to deterministic heuristics if the API key is missing or rate-limited.

## Tech Stack

- **Framework**: Next.js 15 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4 (All-Red Cybersecurity Theme)
- **AI**: Google Gemini (`@google/generative-ai`) + Zod schema validation

## Local Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/chinmayisatish/veylora-ai.git
   cd veylora-ai
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   ```bash
   cp .env.example .env.local
   ```
   Add your Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey) to `.env.local`:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Production Build & Vercel Deployment

1. Build locally to verify:
   ```bash
   npm run build
   ```
2. Import `chinmayisatish/veylora-ai` in Vercel.
3. Add `GEMINI_API_KEY` in **Project Settings → Environment Variables**.
4. Deploy.

> **Disclaimer**: No AI tool can guarantee a message or website is 100% safe. Always verify financial, legal, or urgent requests through official channels.
