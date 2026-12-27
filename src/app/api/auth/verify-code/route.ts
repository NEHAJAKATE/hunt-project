import { NextResponse } from "next/server";
import { hasDurableOtpStore, verifyOtp } from "@/lib/authStore";
import { createSessionToken, hasSessionSecret, SESSION_COOKIE, sessionCookieOptions } from "@/lib/authSession";

export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).host !== request.headers.get("host")) {
      return NextResponse.json({ success: false, message: "Invalid request origin." }, { status: 403 });
    }
    if (process.env.NODE_ENV === "production" && (!hasDurableOtpStore() || !hasSessionSecret())) {
      return NextResponse.json({ success: false, message: "Authentication storage is not configured." }, { status: 503 });
    }

    const body = await request.json().catch(() => null);
    const email = body?.email;
    const code = body?.code;

    if (typeof email !== "string" || typeof code !== "string" || !/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { success: false, message: "Email and verification code are required." },
        { status: 400 }
      );
    }

    const result = await verifyOtp(email, code);

    if (!result.valid) {
      return NextResponse.json(
        { success: false, message: result.reason || "Invalid verification code." },
        { status: 400 }
      );
    }

    const response = NextResponse.json({
      success: true,
      message: "Authentication successful.",
      user: {
        email: email.trim().toLowerCase(),
        authenticatedAt: new Date().toISOString(),
      },
    });
    response.cookies.set(SESSION_COOKIE, createSessionToken(email), sessionCookieOptions());
    return response;
  } catch (error) {
    console.error("[BrainHunt Auth] verify-code error:", error);
    return NextResponse.json(
      { success: false, message: "An unexpected error occurred during verification." },
      { status: 500 }
    );
  }
}
