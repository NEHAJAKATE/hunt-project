import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

interface OtpEntry {
  codeHash: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
}

const otpStore = new Map<string, OtpEntry>();
const otpRequestTimes = new Map<string, number[]>();
const RESEND_COOLDOWN_MS = 45_000;

function hashOtp(code: string): string {
  const secret = process.env.BRAINHUNT_SESSION_SECRET ?? "development-only-brainhunt-otp-secret";
  return createHmac("sha256", secret).update(code.trim()).digest("hex");
}

export function hasDurableOtpStore(): boolean {
  return Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}

async function redisCommand<T>(args: Array<string | number>): Promise<T> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error("A shared Upstash Redis store is required in production.");
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`OTP store unavailable (${response.status}).`);
  const result = (await response.json()) as { result?: T; error?: string };
  if (result.error) throw new Error("OTP store command failed.");
  return result.result as T;
}

export async function allowOtpRequest(identity: string): Promise<boolean> {
  const keyHash = createHmac("sha256", process.env.BRAINHUNT_SESSION_SECRET ?? "development-only-brainhunt-rate-limit")
    .update(identity)
    .digest("hex");
  if (hasDurableOtpStore()) {
    const script = "local count=redis.call('INCR',KEYS[1]); if count==1 then redis.call('PEXPIRE',KEYS[1],ARGV[1]) end; return count";
    const count = await redisCommand<number>(["EVAL", script, 1, `brainhunt:otp-rate:${keyHash}`, 900_000]);
    return count <= 5;
  }
  if (process.env.NODE_ENV === "production") return false;

  const now = Date.now();
  const recent = otpRequestTimes.get(keyHash)?.filter((time) => now - time < 900_000) ?? [];
  if (recent.length >= 5) return false;
  recent.push(now);
  otpRequestTimes.set(keyHash, recent);
  return true;
}

export function generateOtp(): string {
  return randomInt(100_000, 1_000_000).toString();
}

export async function storeOtp(email: string, code: string, ttlSeconds = 600): Promise<boolean> {
  const normalizedEmail = email.trim().toLowerCase();
  const now = Date.now();
  const entry: OtpEntry = {
    codeHash: hashOtp(code),
    expiresAt: now + ttlSeconds * 1000,
    attempts: 0,
    lastSentAt: now,
  };

  if (hasDurableOtpStore()) {
    const script = "local raw=redis.call('GET',KEYS[1]); if raw then local old=cjson.decode(raw); if old.lastSentAt+tonumber(ARGV[2])>tonumber(ARGV[3]) then return 0 end end; redis.call('SET',KEYS[1],ARGV[1],'PX',ARGV[4]); return 1";
    const result = await redisCommand<number>(["EVAL", script, 1, `brainhunt:otp:${normalizedEmail}`, JSON.stringify(entry), RESEND_COOLDOWN_MS, now, ttlSeconds * 1000]);
    return result === 1;
  }

  if (process.env.NODE_ENV === "production") return false;
  const existing = otpStore.get(normalizedEmail);
  if (existing && existing.lastSentAt + RESEND_COOLDOWN_MS > now) return false;
  otpStore.set(normalizedEmail, entry);
  return true;
}

export async function deleteOtp(email: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  if (hasDurableOtpStore()) {
    await redisCommand(["DEL", `brainhunt:otp:${normalizedEmail}`]);
  } else {
    otpStore.delete(normalizedEmail);
  }
}

export async function verifyOtp(email: string, candidateCode: string): Promise<{ valid: boolean; reason?: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  const entry = otpStore.get(normalizedEmail);

  if (hasDurableOtpStore()) {
    const script = "local raw=redis.call('GET',KEYS[1]); if not raw then return -1 end; local entry=cjson.decode(raw); local now=tonumber(ARGV[2]); if entry.expiresAt<=now then redis.call('DEL',KEYS[1]); return -2 end; if entry.attempts>=5 then redis.call('DEL',KEYS[1]); return -3 end; if entry.codeHash==ARGV[1] then redis.call('DEL',KEYS[1]); return 1 end; entry.attempts=entry.attempts+1; if entry.attempts>=5 then redis.call('DEL',KEYS[1]); return -3 end; local ttl=entry.expiresAt-now; redis.call('SET',KEYS[1],cjson.encode(entry),'PX',ttl); return 0";
    const stored = await redisCommand<number>(["EVAL", script, 1, `brainhunt:otp:${normalizedEmail}`, hashOtp(candidateCode), Date.now()]);
    if (stored === 1) return { valid: true };
    if (stored === -2) return { valid: false, reason: "Verification code has expired. Please request a new one." };
    if (stored === -3) return { valid: false, reason: "Too many failed attempts. Please request a new code." };
    if (stored === -1) return { valid: false, reason: "No verification code requested for this email or it has expired." };
    return { valid: false, reason: "Invalid verification code." };
  }

  if (process.env.NODE_ENV === "production") {
    return { valid: false, reason: "Shared verification storage is not configured." };
  }

  if (!entry) {
    return { valid: false, reason: "No verification code requested for this email or it has expired." };
  }

  if (Date.now() > entry.expiresAt) {
    otpStore.delete(normalizedEmail);
    return { valid: false, reason: "Verification code has expired. Please request a new one." };
  }

  if (entry.attempts >= 5) {
    otpStore.delete(normalizedEmail);
    return { valid: false, reason: "Too many failed attempts. Please request a new code." };
  }

  const candidateHash = hashOtp(candidateCode);
  const candidateBuffer = Buffer.from(candidateHash, "hex");
  const storedBuffer = Buffer.from(entry.codeHash, "hex");
  if (candidateBuffer.length !== storedBuffer.length || !timingSafeEqual(candidateBuffer, storedBuffer)) {
    entry.attempts += 1;
    return { valid: false, reason: `Invalid code. ${5 - entry.attempts} attempt(s) remaining.` };
  }

  // Code verified successfully, consume it
  otpStore.delete(normalizedEmail);
  return { valid: true };
}
