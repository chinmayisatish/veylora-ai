import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { analyzeUrlWithGemini } from "@/lib/gemini";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { inspectUrlSafely } from "@/lib/urlSafety";

const UrlRequestSchema = z.object({
  url: z
    .string({ required_error: "Please enter a website URL to check." })
    .trim()
    .min(3, "Please enter a valid website URL.")
    .max(2048, "URL is too long (maximum 2,048 characters)."),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const rate = checkRateLimit(`url:${ip}`);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: "Too many requests. Please wait a moment before checking another link.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request format. Please send JSON with a 'url' field." },
      { status: 400 }
    );
  }

  const parsed = UrlRequestSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message || "Invalid URL input.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const inspection = inspectUrlSafely(parsed.data.url);
  if (!inspection.valid) {
    const status = inspection.blockedPrivateNetwork ? 403 : 400;
    return NextResponse.json(
      { error: inspection.error || "Invalid or unsafe URL." },
      { status }
    );
  }

  const analysis = await analyzeUrlWithGemini(inspection);
  return NextResponse.json({ success: true, result: analysis }, { status: 200 });
}
