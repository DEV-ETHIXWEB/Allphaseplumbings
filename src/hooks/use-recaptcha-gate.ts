import { useCallback, useRef, useState } from "react";
import { verifyRecaptcha } from "@/lib/recaptcha.functions";
import type { RecaptchaHandle } from "@/components/ui/Recaptcha";

/* The signed ticket from the last successful verify(). Every form calls
   submitLeadFromForm right after verify() succeeds; that helper takes the
   ticket from here and sends it with the lead, so the server knows this
   submission passed the captcha (the token itself is single use). */
let pendingTicket: string | undefined;

/** Returns the ticket from the last successful verify() once, then clears it. */
export function takeCaptchaTicket(): string | undefined {
  const t = pendingTicket;
  pendingTicket = undefined;
  return t;
}

/**
 * Shared reCAPTCHA gating logic for lead-gen forms across the site. Renders
 * a <Recaptcha ref={captcha.ref} onVerify={captcha.setToken} /> alongside the
 * form, then call `captcha.verify()` from the submit handler before treating
 * the submission as accepted.
 */
export function useRecaptchaGate() {
  const [token, setToken] = useState("");
  const [error, setError] = useState(false);
  const ref = useRef<RecaptchaHandle>(null);

  const verify = useCallback(async () => {
    if (!token) {
      setError(true);
      return false;
    }
    const result = await verifyRecaptcha({ data: { token } });
    pendingTicket = result.success ? result.ticket : undefined;
    ref.current?.reset();
    setToken("");
    setError(!result.success);
    return result.success;
  }, [token]);

  return { token, setToken, error, ref, verify };
}
