import { NextResponse } from "next/server";
import { allowOtpRequest, generateOtp, hasDurableOtpStore, storeOtp, deleteOtp } from "@/lib/authStore";
import { hasSessionSecret } from "@/lib/authSession";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    const origin = request.headers.get("origin");
    if (origin && new URL(origin).host !== request.headers.get("host")) {
      return NextResponse.json({ success: false, message: "Invalid request origin." }, { status: 403 });
    }

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { success: false, message: "A valid email address is required." },
        { status: 400 }
      );
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      return NextResponse.json(
        { success: false, message: "Email delivery is not configured. Set RESEND_API_KEY and EMAIL_FROM in the server environment." },
        { status: 503 },
      );
    }
    if (process.env.NODE_ENV === "production" && (!hasDurableOtpStore() || !hasSessionSecret())) {
      return NextResponse.json(
        { success: false, message: "Email authentication is not fully configured on this server." },
        { status: 503 },
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    // Only trust proxy-injected client IPs in production. In local dev, the email limit
    // still applies, while all browser users share localhost's same network identity.
    const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const clientIdentity = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-real-ip") ?? (process.env.NODE_ENV === "production" ? forwardedFor ?? "unknown-client" : null);
    if ((clientIdentity && !(await allowOtpRequest(clientIdentity))) || !(await allowOtpRequest(`email:${normalizedEmail}`))) {
      return NextResponse.json({ success: false, message: "Too many code requests. Please try again later." }, { status: 429 });
    }
    const code = generateOtp();
    if (!(await storeOtp(normalizedEmail, code, 600))) {
      return NextResponse.json(
        { success: false, message: "Please wait 45 seconds before requesting another code." },
        { status: 429 },
      );
    }

    const emailSender = process.env.EMAIL_FROM;
    if (!emailSender) {
      await deleteOtp(normalizedEmail).catch(() => undefined);
      return NextResponse.json(
        { success: false, message: "Email sender is not configured. Set EMAIL_FROM to an address on a domain verified with Resend." },
        { status: 503 },
      );
    }

    {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendApiKey}`,
          },
          signal: AbortSignal.timeout(10_000),
          body: JSON.stringify({
            from: emailSender,
            to: normalizedEmail,
            subject: `Your BrainHunt Verification Code: ${code}`,
            html: `
              <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; background: #0c071d; color: #f1f5f9; border-radius: 16px; border: 1px solid #4c1d95;">
                <div style="margin-bottom: 24px; text-align: center;">
                  <h1 style="color: #c084fc; margin: 0; font-size: 24px; letter-spacing: -0.5px;">Brain Hunt</h1>
                  <p style="color: #94a3b8; font-size: 13px; margin-top: 4px;">Codebase Intelligence & Neural Memory Platform</p>
                </div>
                <div style="background: #170d38; border: 1px solid #6b21a8; border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0;">
                  <p style="color: #cbd5e1; font-size: 14px; margin-top: 0; margin-bottom: 12px;">Your 6-digit verification code is:</p>
                  <div style="font-family: monospace; font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #ffffff; background: #0f0826; padding: 16px 20px; border-radius: 8px; display: inline-block; border: 1px solid #a855f7;">
                    ${code}
                  </div>
                  <p style="color: #a855f7; font-size: 12px; margin-top: 16px; margin-bottom: 0;">Code expires in 10 minutes. Do not share this code with anyone.</p>
                </div>
                <p style="color: #64748b; font-size: 12px; line-height: 1.5; text-align: center; margin: 0;">
                  If you didn't request this verification code, you can safely ignore this email.
                </p>
              </div>
            `,
          }),
        });

        if (!res.ok) {
          await deleteOtp(normalizedEmail).catch(() => undefined);
          console.error("[BrainHunt Auth] Resend API returned status:", res.status);
          return NextResponse.json(
            { success: false, message: "Email delivery failed. Please try again later." },
            { status: 502 },
          );
        }
      } catch (err) {
        await deleteOtp(normalizedEmail).catch(() => undefined);
        console.error("[BrainHunt Auth] Failed to dispatch email via Resend:", err);
        return NextResponse.json(
          { success: false, message: "Email delivery failed. Please try again later." },
          { status: 502 },
        );
      }
    }

    return NextResponse.json({
      success: true,
      email: normalizedEmail,
      message: "If this address can receive mail, a verification code has been sent.",
      expiresIn: 600,
      deliveredVia: "resend_email",
    });
  } catch (error) {
    console.error("[BrainHunt Auth] send-code error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to send verification code. Please try again." },
      { status: 500 }
    );
  }
}
