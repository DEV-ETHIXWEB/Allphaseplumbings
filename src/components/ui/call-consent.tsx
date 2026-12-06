/**
 * Shown right above the submit button of every lead form. Grace, the AI phone
 * assistant, calls the visitor back (see lib/form-callback.ts), and US rules
 * require telling people that before they submit.
 */
export function CallConsent({ className = "text-white/75" }: { className?: string }) {
  return (
    <p className={`text-[12px] leading-snug text-center max-w-md mx-auto ${className}`}>
      By submitting, you agree that All Phase Plumbing may call you at this number about your
      request, including with an automated system or AI voice. Consent is not a condition of
      purchase.
    </p>
  );
}
