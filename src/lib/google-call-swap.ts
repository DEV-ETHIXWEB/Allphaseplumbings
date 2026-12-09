/**
 * google-call-swap.ts
 *
 * Google Ads "Calls from website" (conversion action "Calls from website",
 * label AW-10953093685/zyIcCNKJ3sgdELXk6-Yo, Phone call lead, 60s minimum).
 *
 * How it works:
 *   - startGoogleCallSwap() registers the conversion with
 *     gtag('config', '<label>', { phone_conversion_number: '(206) 309-1088',
 *     phone_conversion_callback }).
 *   - For a visitor who arrived from a Google ad, gtag.js assigns a free
 *     Google forwarding number and passes it to that callback.
 *     Every other visitor (SEO, direct, GBP, referral) gets no callback and
 *     keeps seeing (206) 309-1088 exactly as before.
 *   - The forwarding number rings through to (206) 309-1088, so every call
 *     still lands in CallRail; Google Ads additionally ties it to the ad click.
 *
 * The site is a React SPA and the number is rendered by many components (some
 * from WordPress options, some from useTrackedPhone, some as plain copy), so
 * the swap is done once at DOM level: every text node showing the display
 * number and every tel: link pointing at it is rewritten, and a
 * MutationObserver re-applies it to anything React renders later (route
 * changes, menus, modals). Replacements only fire while the original number
 * is present, so the observer can never loop.
 *
 * SSR-safe and never throws: if gtag.js is blocked or the visitor is not from
 * an ad, nothing changes.
 */

const DISPLAY_NUMBER = "(206) 309-1088";
const DISPLAY_DIGITS = "2063091088";

const tenDigits = (s: string) => {
  const d = (s || "").replace(/\D/g, "");
  return d.length === 11 && d.startsWith("1") ? d.slice(1) : d;
};

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "INPUT"]);

function applySwap(formatted: string, mobile: string): void {
  const digits = tenDigits(mobile) || tenDigits(formatted);
  if (digits.length !== 10 || digits === DISPLAY_DIGITS || !formatted) return;
  const href = `tel:${digits}`;

  const fixLink = (a: Element) => {
    const h = a.getAttribute("href") || "";
    if (h.startsWith("tel:") && tenDigits(h.slice(4)) === DISPLAY_DIGITS)
      a.setAttribute("href", href);
    const label = a.getAttribute("aria-label");
    if (label && label.includes(DISPLAY_NUMBER))
      a.setAttribute("aria-label", label.split(DISPLAY_NUMBER).join(formatted));
  };

  const fixText = (t: Text) => {
    const p = t.parentElement;
    if (!p || SKIP_TAGS.has(p.tagName)) return;
    if (t.data.includes(DISPLAY_NUMBER)) t.data = t.data.split(DISPLAY_NUMBER).join(formatted);
  };

  const scan = (root: Node) => {
    if (root.nodeType === Node.TEXT_NODE) return fixText(root as Text);
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    const el = root as Element;
    if (SKIP_TAGS.has(el.tagName)) return;
    if (el.matches('a[href^="tel:"], [aria-label]')) fixLink(el);
    el.querySelectorAll('a[href^="tel:"], [aria-label]').forEach(fixLink);
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) fixText(n as Text);
  };

  scan(document.body);
  new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === "childList") m.addedNodes.forEach(scan);
      else if (m.type === "characterData") fixText(m.target as Text);
      else if (m.type === "attributes") fixLink(m.target as Element);
    }
  }).observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["href", "aria-label"],
  });
}

let started = false;

const CALLS_FROM_WEBSITE = "AW-10953093685/zyIcCNKJ3sgdELXk6-Yo";

/** Call once on the client. Registers the "Calls from website" conversion
    with a callback; gtag.js (deferred until first interaction or 10s) runs
    it only for visitors who came from a Google ad, passing the forwarding
    number assigned to them. The gtag() stub in __root.tsx queues this call
    until the real script arrives. */
export function startGoogleCallSwap(): void {
  if (started || typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
  if (typeof gtag !== "function") return;
  started = true;
  gtag("config", CALLS_FROM_WEBSITE, {
    phone_conversion_number: DISPLAY_NUMBER,
    phone_conversion_callback: (formatted: string, mobile: string) => {
      try {
        applySwap(formatted, mobile);
      } catch {
        /* never break the page over tracking */
      }
    },
  });
}
