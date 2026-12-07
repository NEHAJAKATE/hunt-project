import { NextResponse } from "next/server";
import { createOAuthState } from "@/lib/authSession";

export async function GET(request: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const { origin } = new URL(request.url);
  const redirectUri = `${origin}/api/auth/callback/google`;
  const state = createOAuthState();

  if (!clientId) {
    return NextResponse.redirect(`${origin}/?error=google_oauth_unconfigured`);
  }

  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleAuthUrl.searchParams.set("client_id", clientId);
  googleAuthUrl.searchParams.set("redirect_uri", redirectUri);
  googleAuthUrl.searchParams.set("response_type", "code");
  googleAuthUrl.searchParams.set("scope", "openid email profile");
  googleAuthUrl.searchParams.set("state", state);
  googleAuthUrl.searchParams.set("access_type", "offline");
  googleAuthUrl.searchParams.set("prompt", "consent");

  const response = NextResponse.redirect(googleAuthUrl);
  response.cookies.set("brainhunt_google_state", state, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/api/auth/callback/google", maxAge: 600 });
  return response;
}
