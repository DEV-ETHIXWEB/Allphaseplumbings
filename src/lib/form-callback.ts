/**
 * form-callback.ts
 *
 * Asks the phone system (AWS) to have Grace call a website lead back. Server
 * side only: the token must never reach the browser.
 *
 * Environment variables (both required, otherwise nothing happens):
 *   FORM_CALLBACK_URL    e.g. https://voice.example.com/forms/callback
 *   FORM_CALLBACK_TOKEN  shared secret, same value as FORM_CALL_TOKEN on AWS
 *
 * Never throws and never affects the lead email or what the visitor sees.
 */

import type { LeadPayload } from "@/lib/lead-email-template";

export async function requestGraceCall(lead: LeadPayload): Promise<void> {
  const url = process.env.FORM_CALLBACK_URL;
  const token = process.env.FORM_CALLBACK_TOKEN;
  // The chatbot does not show the call consent line, so its leads are not called.
  if (!url || !token || !lead.callConsent || !lead.phone) return;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-form-token": token },
      body: JSON.stringify({
        name: lead.name || [lead.firstName, lead.lastName].filter(Boolean).join(" "),
        phone: lead.phone,
        zip: lead.zip,
        service: Array.isArray(lead.service) ? lead.service.join(", ") : lead.service,
        message: lead.message,
        consent: true,
      }),
      signal: AbortSignal.timeout(9_000),
    });
    if (!res.ok) console.error(`[form-callback] phone system responded ${res.status}`);
  } catch (err) {
    console.error("[form-callback] request failed:", err);
  }
}
