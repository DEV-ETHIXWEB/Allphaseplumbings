/**
 * lead-guard.ts
 *
 * Server-side abuse guards for the lead pipeline (sendLeadEmail and the Grace
 * callback). Only used inside server function handlers, so none of this ships
 * to the browser.
 *
 *   - reCAPTCHA secret lookup: the real RECAPTCHA_SECRET_KEY, or Google's
 *     always-pass test secret outside production only.
 *   - Captcha tickets: reCAPTCHA v2 tokens are single use and the browser
 *     spends its token on verifyRecaptcha before it sends the lead, so that
 *     call hands back a short-lived signed ticket. sendLeadEmail accepts the
 *     ticket as server-side proof that this submission passed the captcha.
 *   - In-memory rate limits keyed by client IP and phone number. They are per
 *     server instance (Vercel may run several), so they are a brake on
 *     scripted abuse, not an exact quota.
 */

import { getRequestHeader } from "@tanstack/react-start/server";

// Google's published test secret: every token passes. Never used in production.
// https://developers.google.com/recaptcha/docs/faq#id-like-to-run-automated-tests-with-recaptcha-what-should-i-do
const TEST_SECRET_KEY = "6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe";

/** The reCAPTCHA secret to verify with, or undefined when none is configured in production. */
export function recaptchaSecret(): string | undefined {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (secret) return secret;
  return process.env.NODE_ENV === "production" ? undefined : TEST_SECRET_KEY;
}

/* ── Captcha tickets ──────────────────────────────────────────────────── */

const TICKET_TTL_MS = 10 * 60 * 1000;
const usedTickets = new Map<string, number>(); // nonce -> expiry

function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sign(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(`lead-captcha-ticket:${secret}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return toBase64Url(new Uint8Array(sig));
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Issued by verifyRecaptcha after Google confirms the token. */
export async function issueCaptchaTicket(secret: string): Promise<string> {
  const nonce = toBase64Url(crypto.getRandomValues(new Uint8Array(16)));
  const payload = `${Date.now() + TICKET_TTL_MS}.${nonce}`;
  return `${payload}.${await sign(secret, payload)}`;
}

/** True once per valid, unexpired ticket (on this server instance). */
export async function consumeCaptchaTicket(ticket: string | undefined): Promise<boolean> {
  const secret = recaptchaSecret();
  if (!secret || !ticket) return false;
  const [exp, nonce, sig] = ticket.split(".");
  if (!exp || !nonce || !sig) return false;
  const expiry = Number(exp);
  const now = Date.now();
  if (!Number.isFinite(expiry) || expiry < now || expiry > now + TICKET_TTL_MS) return false;
  if (!safeEqual(sig, await sign(secret, `${exp}.${nonce}`))) return false;
  for (const [n, e] of usedTickets) if (e < now) usedTickets.delete(n);
  if (usedTickets.has(nonce)) return false;
  usedTickets.set(nonce, expiry);
  return true;
}

/* ── Rate limits ──────────────────────────────────────────────────────── */

type Bucket = Map<string, number[]>;

/** Sliding-window limiter: records the hit and returns false once `limit` is reached. */
function allow(bucket: Bucket, key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (bucket.size > 5000) {
    for (const [k, hits] of bucket) if (hits[hits.length - 1] <= now - windowMs) bucket.delete(k);
  }
  const hits = (bucket.get(key) ?? []).filter((t) => t > now - windowMs);
  if (hits.length >= limit) {
    bucket.set(key, hits);
    return false;
  }
  hits.push(now);
  bucket.set(key, hits);
  return true;
}

const leadsByIp: Bucket = new Map();
const callsByIp: Bucket = new Map();
const callsByPhone: Bucket = new Map();

/** Leads per IP: 5 per 10 minutes is far above what a real visitor sends. */
export function allowLead(ip: string): boolean {
  return allow(leadsByIp, ip, 5, 10 * 60 * 1000);
}

/** Grace callbacks: 1 per phone number per 30 minutes, 3 per IP per hour. */
export function allowGraceCall(phoneDigits: string, ip: string): boolean {
  if (!allow(callsByPhone, phoneDigits, 1, 30 * 60 * 1000)) return false;
  return ip === "unknown" || allow(callsByIp, ip, 3, 60 * 60 * 1000);
}

/* ── Request helpers ──────────────────────────────────────────────────── */

/** Client IP. Vercel sets x-forwarded-for (first entry is the visitor) and x-real-ip. */
export function clientIp(): string {
  try {
    const first = getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim();
    return first || getRequestHeader("x-real-ip")?.trim() || "unknown";
  } catch {
    return "unknown";
  }
}

/** A valid 10-digit US (NANP) number as digits only, or undefined. */
export function usPhoneDigits(phone: string | undefined): string | undefined {
  if (!phone) return undefined;
  let digits = phone.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(digits) ? digits : undefined;
}
