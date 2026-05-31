import { NextRequest, NextResponse } from "next/server";
import { anthropic } from "@ai-sdk/anthropic";
import {
  convertToModelMessages,
  streamText,
  type ModelMessage,
  type UIMessage,
} from "ai";
import { verifySessionCookie, AUTH_COOKIE_NAME } from "@/lib/auth";
import { perIpHour, perIpDay, perSessionDay, getClientIp } from "@/lib/ratelimit";
import { SYSTEM_PROMPT } from "@/lib/prompt";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const cookieVal = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  const session = await verifySessionCookie(cookieVal);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = getClientIp(req.headers);
  const [ipHour, ipDay, sessDay] = await Promise.all([
    perIpHour().limit(ip),
    perIpDay().limit(ip),
    perSessionDay().limit(session.sid),
  ]);

  if (!ipHour.success || !ipDay.success || !sessDay.success) {
    return NextResponse.json(
      { error: "Rate limit reached. Please try again later." },
      { status: 429 }
    );
  }

  let body: { messages?: UIMessage[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!Array.isArray(body.messages)) {
    return NextResponse.json({ error: "messages must be an array" }, { status: 400 });
  }

  const userMessages = await convertToModelMessages(body.messages);

  const messages: ModelMessage[] = [
    {
      role: "system",
      content: SYSTEM_PROMPT,
      providerOptions: {
        anthropic: { cacheControl: { type: "ephemeral" } },
      },
    },
    ...userMessages,
  ];

  const model = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6";

  const result = streamText({
    model: anthropic(model),
    messages,
  });

  return result.toUIMessageStreamResponse();
}
