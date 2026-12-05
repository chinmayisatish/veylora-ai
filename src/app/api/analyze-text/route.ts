import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { analyzeTextWithGemini } from "@/lib/gemini";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

const TextRequestSchema = z.object({
  text: z
    .string({ required_error: "Please paste a message to analyse." })
    .trim()
    .min(5, "Please enter at least 5 characters so we can analyse the message.")
    .max(5000, "Message is too long (maximum 5,000 characters)."),
});

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const rate = checkRateLimit(`text:${ip}`);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: "Too many requests. Please wait a moment before checking another message.",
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
      { error: "Invalid request format. Please send JSON with a 'text' field." },
      { status: 400 }
    );
  }

  const parsed = TextRequestSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message || "Invalid message input.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const analysis = await analyzeTextWithGemini(parsed.data.text);
  return NextResponse.json({ success: true, result: analysis }, { status: 200 });
}
