import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "brainhunt_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

function getSessionSecret(): string {
  const secret = process.env.BRAINHUNT_SESSION_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV !== "production") {
    return "development-only-brainhunt-session-secret-change-me";
  }
  throw new Error("BRAINHUNT_SESSION_SECRET must be set to at least 32 characters.");
}

export function createOAuthState(): string {
  return randomBytes(32).toString("base64url");
}

export function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function createSessionToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email: email.trim().toLowerCase(), exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS }),
  ).toString("base64url");
  const signature = createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function readSessionToken(token: string | undefined): { email: string } | null {
  if (!token) return null;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return null;

  try {
    const expected = createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
    if (!safeEqual(signature, expected)) return null;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { email?: unknown; exp?: unknown };
    if (typeof data.email !== "string" || typeof data.exp !== "number" || data.exp <= Date.now() / 1000) return null;
    return { email: data.email };
  } catch {
    return null;
  }
}

export function sessionCookieOptions(secure = process.env.NODE_ENV === "production") {
  return {
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

export function hasSessionSecret(): boolean {
  return process.env.NODE_ENV !== "production" || Boolean(process.env.BRAINHUNT_SESSION_SECRET && process.env.BRAINHUNT_SESSION_SECRET.length >= 32);
}