import { getCookie, setCookie, deleteCookie } from "@tanstack/react-start/server";
import { getServerEnv } from "./env";

const SESSION_COOKIE = "admin_session";
const SESSION_MAX_AGE_SEC = 60 * 60 * 24; // 24 hours

/** Constant-time string comparison to prevent timing attacks. */
export function timingSafeEqual(a: string, b: string): boolean {
  const maxLen = Math.max(a.length, b.length);
  let mismatch = a.length === b.length ? 0 : 1;
  for (let i = 0; i < maxLen; i++) {
    const ca = i < a.length ? a.charCodeAt(i) : 0;
    const cb = i < b.length ? b.charCodeAt(i) : 0;
    mismatch |= ca ^ cb;
  }
  return mismatch === 0;
}

async function getHmacKey(secret: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function signPayload(payload: string): Promise<string> {
  const secret = await getServerEnv("SESSION_SECRET");
  if (!secret) {
    throw new Error("SESSION_SECRET is not configured on the server");
  }
  const key = await getHmacKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return `${payload}.${toBase64Url(new Uint8Array(sig))}`;
}

async function verifyPayload(token: string): Promise<string | null> {
  const dotIdx = token.lastIndexOf(".");
  if (dotIdx <= 0) return null;
  const payload = token.slice(0, dotIdx);
  const expected = await signPayload(payload);
  return timingSafeEqual(token, expected) ? payload : null;
}

// Simple in-memory login rate limiter
const loginAttempts = new Map<string, { count: number; windowStart: number }>();
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now - entry.windowStart > WINDOW_MS) {
    loginAttempts.set(key, { count: 1, windowStart: now });
    return true;
  }
  if (entry.count >= MAX_ATTEMPTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

export async function loginAdmin(password: string): Promise<void> {
  const adminPassword = await getServerEnv("ADMIN_PASSWORD");
  if (!adminPassword) {
    throw new Error("ADMIN_PASSWORD is not configured on the server");
  }
  if (!checkRateLimit("admin-login")) {
    throw new Error("Too many login attempts. Please wait 15 minutes and try again.");
  }
  if (!timingSafeEqual(password, adminPassword)) {
    throw new Error("Invalid password");
  }

  loginAttempts.delete("admin-login");
  const issuedAt = Date.now().toString();
  const signed = await signPayload(issuedAt);

  setCookie(SESSION_COOKIE, signed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}

export async function isAuthenticated(): Promise<boolean> {
  try {
    const cookie = getCookie(SESSION_COOKIE);
    if (!cookie) return false;
    const payload = await verifyPayload(cookie);
    if (!payload) return false;
    const issuedAt = Number.parseInt(payload, 10);
    if (!Number.isFinite(issuedAt)) return false;
    return Date.now() - issuedAt <= SESSION_MAX_AGE_SEC * 1000;
  } catch {
    return false;
  }
}

export async function requireAdminSession(): Promise<void> {
  const ok = await isAuthenticated();
  if (!ok) {
    throw new Error("UNAUTHORIZED: Admin session required. Please log in again.");
  }
}

export function logoutAdmin(): void {
  deleteCookie(SESSION_COOKIE, { path: "/" });
}
