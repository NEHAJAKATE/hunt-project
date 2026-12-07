import { NextResponse } from "next/server";
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/authSession";

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ success: false, message: "Local demo sign-in is disabled in production." }, { status: 404 });
  }

  try {
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).host !== request.headers.get("host")) {
      return NextResponse.json({ success: false, message: "Invalid request origin." }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const email = typeof body.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())
      ? body.email.trim().toLowerCase()
      : "local-demo@brainhunt.test";
    const displayName = typeof body.displayName === "string" ? body.displayName.trim().slice(0, 80) : "Local Demo";

    const response = NextResponse.json({ success: true, user: { email, displayName } });
    response.cookies.set(SESSION_COOKIE, createSessionToken(email), sessionCookieOptions(false));
    return response;
  } catch {
    return NextResponse.json({ success: false, message: "Could not start the local demo session." }, { status: 500 });
  }
}