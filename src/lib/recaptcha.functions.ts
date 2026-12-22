/**
 * recaptcha.functions.ts
 *
 * Server-side verification of Google reCAPTCHA v2 tokens. Runs only on the
 * server so the secret key is never sent to the browser.
 *
 * Environment variable required in production: RECAPTCHA_SECRET_KEY
 * Outside production it falls back to Google's published test secret (always
 * passes) so the flow works locally before real keys are set. In production
 * without the key, forms are not blocked (so no lead is lost) and Grace
 * callbacks are held back only by rate limits. See lead-guard.ts.
 */

import { createServerFn } from "@tanstack/react-start";
import { issueCaptchaTicket, recaptchaSecret } from "@/lib/lead-guard";

export const verifyRecaptcha = createServerFn({ method: "POST" })
  .inputValidator((data: { token: string }) => ({
    token: typeof data?.token === "string" ? data.token.slice(0, 4000) : "",
  }))
  .handler(async ({ data }): Promise<{ success: boolean; ticket?: string }> => {
    if (!data.token) return { success: false };

    const secret = recaptchaSecret();
    if (!secret) {
      console.error(
        "[recaptcha] RECAPTCHA_SECRET_KEY is not set: form accepted unchecked (Grace callbacks are rate limited only)",
      );
      return { success: true };
    }

    try {
      const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret, response: data.token }),
        signal: AbortSignal.timeout(8_000),
      });
      const json = (await res.json()) as { success: boolean };
      if (!json.success) return { success: false };
      // Proof for sendLeadEmail, which cannot re-check the (single use) token.
      return { success: true, ticket: await issueCaptchaTicket(secret) };
    } catch {
      return { success: false };
    }
  });
