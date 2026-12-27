import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, safeEqual, SESSION_COOKIE, sessionCookieOptions } from "@/lib/authSession";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");
  const state = searchParams.get("state");
  const expectedState = request.cookies.get("brainhunt_github_state")?.value;

  if (error || !code || !state || !expectedState || !safeEqual(state, expectedState)) {
    return NextResponse.redirect(`${origin}/?error=${encodeURIComponent(error || "oauth_failed")}`);
  }

  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${origin}/?error=github_credentials_missing`);
  }

  try {
    // 1. Exchange code for access token with GitHub
    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
      }),
    });

    if (!tokenResponse.ok) return NextResponse.redirect(`${origin}/?error=invalid_token`);
    const tokenData = await tokenResponse.json();
    if (!tokenData.access_token) {
      return NextResponse.redirect(`${origin}/?error=invalid_token`);
    }

    // 2. Fetch authenticated GitHub user profile
    const userResponse = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        "User-Agent": "BrainHunt-App",
      },
    });

    if (!userResponse.ok) return NextResponse.redirect(`${origin}/?error=github_profile_failed`);
    const userData = await userResponse.json();
    let userEmail = userData.email as string | null;
    if (!userEmail) {
      const emailsResponse = await fetch("https://api.github.com/user/emails", {
        headers: { Authorization: `Bearer ${tokenData.access_token}`, "User-Agent": "BrainHunt-App", Accept: "application/vnd.github+json" },
      });
      if (emailsResponse.ok) {
        const emails = (await emailsResponse.json()) as Array<{ email: string; primary: boolean; verified: boolean }>;
        userEmail = emails.find((entry) => entry.primary && entry.verified)?.email ?? null;
      }
    }
    if (!userEmail) return NextResponse.redirect(`${origin}/?error=verified_email_required`);

    // 3. Set a session cookie and redirect to workspace projects
    const response = NextResponse.redirect(`${origin}/projects?auth=github_success`);
    response.cookies.set(SESSION_COOKIE, createSessionToken(userEmail), sessionCookieOptions());
    response.cookies.set("brainhunt_github_state", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/api/auth/callback/github", maxAge: 0 });

    return response;
  } catch (err) {
    console.error("[BrainHunt Auth] GitHub OAuth callback error:", err);
    return NextResponse.redirect(`${origin}/?error=oauth_server_error`);
  }
}
