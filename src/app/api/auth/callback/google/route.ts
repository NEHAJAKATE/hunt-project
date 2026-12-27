import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, safeEqual, SESSION_COOKIE, sessionCookieOptions } from "@/lib/authSession";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");
  const state = searchParams.get("state");
  const expectedState = request.cookies.get("brainhunt_google_state")?.value;

  if (error || !code || !state || !expectedState || !safeEqual(state, expectedState)) {
    return NextResponse.redirect(`${origin}/?error=${encodeURIComponent(error || "google_oauth_failed")}`);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = `${origin}/api/auth/callback/google`;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${origin}/?error=google_credentials_missing`);
  }

  try {
    // 1. Exchange code for Google tokens
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenResponse.ok) return NextResponse.redirect(`${origin}/?error=invalid_google_token`);
    const tokenData = await tokenResponse.json();
    if (!tokenData.access_token) {
      return NextResponse.redirect(`${origin}/?error=invalid_google_token`);
    }

    // 2. Fetch authenticated Google user profile
    const userResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userResponse.ok) return NextResponse.redirect(`${origin}/?error=google_profile_failed`);
    const userData = await userResponse.json();
    if (userData.email_verified !== true || typeof userData.email !== "string") {
      return NextResponse.redirect(`${origin}/?error=verified_email_required`);
    }
    const userEmail = userData.email;

    // 3. Set a session cookie and redirect to workspace
    const response = NextResponse.redirect(`${origin}/projects?auth=google_success`);
    response.cookies.set(SESSION_COOKIE, createSessionToken(userEmail), sessionCookieOptions());
    response.cookies.set("brainhunt_google_state", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/api/auth/callback/google", maxAge: 0 });

    return response;
  } catch (err) {
    console.error("[BrainHunt Auth] Google OAuth callback error:", err);
    return NextResponse.redirect(`${origin}/?error=google_oauth_error`);
  }
}
