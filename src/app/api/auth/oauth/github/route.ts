import { NextResponse } from "next/server";
import { createOAuthState } from "@/lib/authSession";

export async function GET(request: Request) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const { origin } = new URL(request.url);
  const redirectUri = `${origin}/api/auth/callback/github`;
  const state = createOAuthState();

  if (!clientId) {
    // If GitHub OAuth is not yet configured with client credentials, inform the client
    return NextResponse.redirect(
      `${origin}/?error=github_oauth_unconfigured`
    );
  }

  // Real GitHub OAuth redirect URL
  const githubAuthUrl = new URL("https://github.com/login/oauth/authorize");
  githubAuthUrl.searchParams.set("client_id", clientId);
  githubAuthUrl.searchParams.set("redirect_uri", redirectUri);
  githubAuthUrl.searchParams.set("scope", "user:email");
  githubAuthUrl.searchParams.set("state", state);

  const response = NextResponse.redirect(githubAuthUrl);
  response.cookies.set("brainhunt_github_state", state, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/api/auth/callback/github", maxAge: 600 });
  return response;
}
