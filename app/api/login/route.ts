import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { constantTimePasswordEqual, createSessionCookie } from "@/lib/auth";

export const runtime = "nodejs";

const Body = z.object({ password: z.string().min(1).max(200) });

export async function POST(req: NextRequest) {
  const expected = process.env.CLASS_PASSWORD;
  if (!expected) {
    return NextResponse.json({ error: "Server not configured" }, { status: 500 });
  }

  let parsed: { password: string };
  try {
    parsed = Body.parse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!constantTimePasswordEqual(parsed.password, expected)) {
    return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  }

  const cookie = await createSessionCookie();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(cookie.name, cookie.value, cookie.options);
  return res;
}
