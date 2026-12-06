import { useState, useEffect, useRef, type CSSProperties } from "react";
import { Phone, Home, Building2, Star } from "lucide-react";
import { StarBorder } from "@/components/ui/StarBorder";
import Particles from "@/components/ui/Particles";
import mascot from "@/assets/better-mascot.webp";
import { useTrackedPhone } from "@/hooks/use-site-options";
import { Recaptcha } from "@/components/ui/Recaptcha";
import { useRecaptchaGate } from "@/hooks/use-recaptcha-gate";
import { CallConsent } from "@/components/ui/call-consent";
import { submitLeadFromForm } from "@/lib/lead-form";
import { ZipCombobox } from "@/components/ui/ZipCombobox";
import { isServedZip } from "@/lib/chatbot/service-area";
import { ServicePicker } from "@/components/ui/ServicePicker";
import { useServicePicker } from "@/hooks/use-service-picker";
import { RESIDENTIAL_SERVICES, COMMERCIAL_SERVICES } from "@/data/service-options";
import { GOOGLE_REVIEWS } from "@/data/area-content";

/* PC (lg+) keeps every tagline to two lines. */
const HERO_TAGLINES_PC: readonly (readonly string[])[] = [
  ["Your Home's Plumbing,", "Done Right the First Time."],
  ["24/7 Emergency Service", "When Pipes Won't Wait."],
  ["Licensed, Insured & Trusted", "in Seattle Since 1989."],
  ["From Quick Fixes to Full Repipes,", "We've Got You Covered."],
] as const;

/* Mobile/tablet shows the "Licensed, Insured & Trusted" tagline as four lines. */
const HERO_TAGLINES_MOBILE: readonly (readonly string[])[] = [
  ["Your Home's Plumbing,", "Done Right the First Time."],
  ["24/7 Emergency Service", "When Pipes Won't Wait."],
  ["Licensed, Insured", "& Trusted", "in Seattle", "Since 1989."],
  ["From Quick Fixes to Full Repipes,", "We've Got You Covered."],
] as const;

function CyclingSplitText({
  lines,
  intervalMs = 3000,
  className,
  style,
}: {
  lines: readonly (readonly string[])[];
  intervalMs?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (document.fonts?.status === "loaded") {
      setFontsLoaded(true);
    } else {
      document.fonts?.ready.then(() => setFontsLoaded(true));
    }
  }, []);

  /* GSAP + SplitText are loaded on demand here (not statically) so ~100KB of
     animation code stays off the critical path. The first tagline is already
     SSR'd as real text; the animation simply takes over once fonts + gsap are
     ready. */
  useEffect(() => {
    if (!fontsLoaded || !ref.current) return;
    const el = ref.current;
    let killed = false;
    let cleanup: (() => void) | null = null;

    Promise.all([import("gsap"), import("gsap/SplitText")]).then(([gsapMod, splitMod]) => {
      if (killed || !el.isConnected) return;
      const gsap = gsapMod.gsap;
      const GSAPSplitText = splitMod.SplitText;
      gsap.registerPlugin(GSAPSplitText);

      let split: InstanceType<typeof GSAPSplitText> | null = null;
      const tweens: gsap.core.Tween[] = [];
      const delayedCalls: gsap.core.Tween[] = [];

      const playLine = (i: number) => {
        if (killed) return;
        const next = (i + 1) % lines.length;

        if (split) {
          try {
            split.revert();
          } catch {
            /* noop */
          }
          split = null;
        }
        el.innerHTML = lines[i].join("<br/>");
        split = new GSAPSplitText(el, {
          type: "chars,lines",
          linesClass: "split-line",
          charsClass: "split-char",
          smartWrap: true,
        });

        gsap.set(split.chars, {
          opacity: 0,
          y: 44,
          willChange: "transform, opacity",
          force3D: true,
        });

        const inTween = gsap.to(split.chars, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.025,
          ease: "power3.out",
          onComplete: () => {
            // A single headline (e.g. a service landing page) reveals once and
            // stays — no hold/out/loop. The home page (multiple taglines) cycles.
            if (killed || lines.length <= 1) return;
            const holdSec = Math.max(0.4, (intervalMs - 1400) / 1000);
            const hold = gsap.delayedCall(holdSec, () => {
              if (killed || !split) return;
              const outTween = gsap.to(split.chars, {
                opacity: 0,
                y: -36,
                duration: 0.5,
                stagger: 0.012,
                ease: "power3.in",
                onComplete: () => {
                  if (killed) return;
                  playLine(next);
                },
              });
              tweens.push(outTween);
            });
            delayedCalls.push(hold);
          },
        });
        tweens.push(inTween);
      };

      playLine(0);

      cleanup = () => {
        tweens.forEach((t) => t.kill());
        delayedCalls.forEach((d) => d.kill());
        if (split) {
          try {
            split.revert();
          } catch {
            /* noop */
          }
        }
      };
    });

    return () => {
      killed = true;
      cleanup?.();
    };
  }, [fontsLoaded, lines, intervalMs]);

  /* Render first tagline as real text at first paint so the H1 (LCP element)
     is never empty while fonts/GSAP load. GSAP overwrites innerHTML on start. */
  return (
    <h1
      ref={ref}
      className={className}
      style={style}
      aria-live="polite"
      dangerouslySetInnerHTML={{ __html: lines[0].join("<br/>") }}
    />
  );
}

export function Hero({
  /* Optional overrides so service landing pages can name the service in the
     hero. Defaults reproduce the home-page hero exactly. */
  taglinesPc = HERO_TAGLINES_PC,
  taglinesMobile = HERO_TAGLINES_MOBILE,
  subtitle = "Serving Tukwila & the Greater Seattle Area with Expert Care Since 1989.",
  /* When set (landing pages), a gold pill with the service name renders above
     the cycling headline. Undefined on the home page → no badge. */
  badge,
}: {
  taglinesPc?: readonly (readonly string[])[];
  taglinesMobile?: readonly (readonly string[])[];
  subtitle?: string;
  badge?: string;
} = {}) {
  const opts = useTrackedPhone();
  const [serviceType, setServiceType] = useState<"residential" | "commercial">("residential");
  const [smsOptIn, setSmsOptIn] = useState(false);
  const [zip, setZip] = useState("");
  const [mascotIn, setMascotIn] = useState(false);
  const [sent, setSent] = useState(false);
  const captcha = useRecaptchaGate();
  const servicePicker = useServicePicker();

  /* Defer the background video + WebGL particles until the page is loaded and
     idle. Poster image is the LCP element; video/particles must not compete
     for bandwidth or main thread during first paint. */
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [showParticles, setShowParticles] = useState(false);
  /* Phones pay far more per particle (WebGL draw + rAF on a weak GPU), so the
     count is cut there rather than dropping the effect entirely. */
  const [particleCount, setParticleCount] = useState(170);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    let cancelled = false;
    const start = () =>
      idle(() => {
        if (cancelled) return;
        // Do not load background video on mobile to save payload
        if (window.innerWidth >= 1024) {
          setVideoSrc("/videos/seattle-bg.mp4");
        }
        setParticleCount(window.innerWidth >= 1024 ? 170 : 60);
        setShowParticles(true);
      });
    if (document.readyState === "complete") {
      start();
    } else {
      window.addEventListener("load", start, { once: true });
    }
    return () => {
      cancelled = true;
      window.removeEventListener("load", start);
    };
  }, []);
  useEffect(() => {
    if (videoSrc && videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch(() => {});
    }
  }, [videoSrc]);
  /* Mascot slides up on first paint */
  useEffect(() => {
    const t = setTimeout(() => setMascotIn(true), 120);
    return () => clearTimeout(t);
  }, []);

  /* PC (lg+) shows the cycling tagline as two lines; mobile/tablet use the
     four-line variant of the "Licensed, Insured & Trusted" tagline. */
  const [isPc, setIsPc] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsPc(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return (
    <section className="relative overflow-hidden bg-[#cdd9e8] min-h-[820px]">
      {/* ── Background still ──
          This image is the LCP element on phones (the video never loads below
          1024px). It is a real <img> rather than the video's `poster`
          attribute so it can carry a srcSet: `poster` takes a single URL, which
          meant phones downloaded the full 1280px still. */}
      <picture>
        {/* Explicit media rules rather than srcSet widths: with `sizes="100vw"`
            a 412px phone at DPR 1.75 still resolves to the 1280px file. These
            two breakpoints mirror the preload hints in the route head exactly,
            so the preloaded file is always the one that gets used. */}
        <source media="(max-width: 1023px)" srcSet="/videos/seattle-bg-poster-800.webp" />
        <img
          src="/videos/seattle-bg-poster.webp"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          width={1280}
          height={720}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
        />
      </picture>

      {/* ── Video background, desktop only, fades in over the still ──
          Full opacity: the still/video carry the image itself, contrast for
          the white hero text comes entirely from the single tint layer below.
          The old 0.8 opacity on both layers let the light section background
          bleed through and washed the footage out like a haze filter. */}
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
        style={{ opacity: videoSrc ? 1 : 0, transition: "opacity 0.6s ease" }}
        aria-hidden="true"
      >
        {videoSrc && <source src={videoSrc} type="video/mp4" />}
      </video>

      {/* ── Navy tint, single layer, for hero-text contrast ── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "#1E3A6E", opacity: 0.16 }}
        aria-hidden="true"
      />

      {/* ── Content ── */}
      <div className="relative z-10 container mx-auto px-4 pt-28 pb-0" style={{ zoom: 0.9 }}>
        {/* ── Two-column: text LEFT ·  mascot RIGHT ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-end">
          {/* LEFT, hero copy (10% larger). The old negative left margin pulled
             the copy under the fixed accessibility launcher (bottom-left)
             whenever the container ran edge-to-edge — which happens at the lower
             edge of every breakpoint (≈1024/1280/1536px). Use a small left inset
             instead so the Google card / subtitle always clear the launcher. */}
          <div className="pb-0 lg:pb-28 lg:ml-0 lg:pl-8 lg:[transform:scale(1.1)_translateX(0%)] lg:[transform-origin:top_left]">
            <span
              className="hidden sm:inline-block text-white font-bold text-[34px] tracking-wide"
              style={{
                WebkitTextStroke: "1px #1E3A6E",
                paintOrder: "stroke fill",
                textShadow: "0 2px 8px rgba(15,34,70,0.55)",
              }}
            >
              All Phase Plumbing
            </span>

            {/* Landing-page service name badge (only when `badge` is provided). */}
            {badge && (
              <div className="mt-3 sm:mt-4 mb-1">
                <span
                  className="inline-block rounded-full bg-[#F5C842] border-2 border-[#1E3A6E] px-4 py-1.5 text-[12px] sm:text-[15px] font-black uppercase tracking-[0.18em] text-[#1E3A6E] shadow-[0_6px_18px_-4px_rgba(245,200,66,0.7)]"
                  style={{ fontFamily: "'Poppins', sans-serif" }}
                >
                  {badge}
                </span>
              </div>
            )}

            <div className="mt-0 sm:mt-4 relative" style={{ minHeight: "2.6em" }}>
              <CyclingSplitText
                lines={isPc ? taglinesPc : taglinesMobile}
                intervalMs={3000}
                className="max-w-[240px] sm:max-w-none text-[36px] sm:text-[48px] lg:text-[50px] text-white leading-[1.15] lg:whitespace-nowrap"
                style={{
                  fontFamily: "'Poppins', sans-serif",
                  fontWeight: 900,
                  WebkitTextStroke: "1.5px #1E3A6E",
                  paintOrder: "stroke fill",
                  textShadow: "0 4px 14px rgba(15,34,70,0.7), 0 2px 4px rgba(0,0,0,0.35)",
                }}
              />
            </div>

            <p
              className="hidden sm:block mt-3 sm:mt-5 text-[16px] sm:text-[30px]
                         max-w-[210px] sm:max-w-lg
                         leading-snug sm:leading-relaxed font-semibold sm:font-medium"
            >
              <span
                className="hero-subtitle-text text-white"
                style={{
                  WebkitTextStroke: "0px",
                  paintOrder: "stroke fill",
                  /* Layered navy shadow gives the text a soft "drop" against
                     the light sky on mobile, without the boxy highlight. */
                  textShadow:
                    "0 1px 0 rgba(15,34,70,0.95), 0 2px 4px rgba(15,34,70,0.9), 0 4px 12px rgba(15,34,70,0.75), 0 0 18px rgba(15,34,70,0.55)",
                  lineHeight: "1.4",
                }}
              >
                {subtitle}
              </span>
            </p>

            {/* Google rating badge, rendered as markup rather than the old
                assets/google-rating-card.webp.
                That image had "Google 5.0 — 50+ reviews" baked into its pixels,
                which were placeholder figures. The real profile reads 4.8 from
                53 reviews, so the image is now simply wrong, and any image with
                numbers in it goes stale the moment a review lands. Rendering
                from GOOGLE_REVIEWS means the badge can never disagree with the
                data again, and it drops an image from the hero. */}
            {GOOGLE_REVIEWS.verified && GOOGLE_REVIEWS.count > 0 && (
              <a
                href={GOOGLE_REVIEWS.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 sm:mt-6 mb-3 sm:mb-0 inline-flex items-center gap-3 rounded-xl
                           bg-white/95 px-4 py-3 shadow-[0_10px_28px_rgba(15,34,70,0.45)]
                           transition-transform hover:scale-[1.02]"
                aria-label={`Rated ${GOOGLE_REVIEWS.rating} out of 5 from ${GOOGLE_REVIEWS.count} Google reviews`}
              >
                <span
                  className="text-[22px] font-normal leading-none"
                  style={{
                    fontFamily: "'Product Sans','Google Sans','Inter',sans-serif",
                    letterSpacing: "-0.02em",
                  }}
                  aria-hidden="true"
                >
                  <span className="text-[#4285F4]">G</span>
                  <span className="text-[#EA4335]">o</span>
                  <span className="text-[#FBBC05]">o</span>
                  <span className="text-[#4285F4]">g</span>
                  <span className="text-[#34A853]">l</span>
                  <span className="text-[#EA4335]">e</span>
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="flex items-center gap-1.5">
                    <span className="text-[17px] font-black text-[#1E3A6E]">
                      {GOOGLE_REVIEWS.rating}
                    </span>
                    <span className="flex gap-0.5" aria-hidden="true">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={
                            /* Half-step ratings round down to a filled star only
                               when the star is fully earned, so 4.8 shows four
                               solid and one muted rather than five solid. */
                            i < Math.floor(GOOGLE_REVIEWS.rating)
                              ? "size-4 fill-[#FBBC05] text-[#FBBC05]"
                              : "size-4 text-gray-300"
                          }
                        />
                      ))}
                    </span>
                  </span>
                  <span className="text-[12px] font-semibold text-gray-600">
                    {GOOGLE_REVIEWS.count} Google reviews
                  </span>
                </span>
              </a>
            )}
          </div>

          {/* RIGHT, mascot, bottom-aligned, animates in on landing */}
          <div
            className="hidden lg:flex items-end justify-end"
            style={{
              opacity: mascotIn ? 1 : 0,
              transform: mascotIn ? "translate(8%, 0)" : "translate(8%, 60px)",
              transition: "opacity 0.9s ease, transform 0.9s cubic-bezier(0.22,1,0.36,1)",
            }}
          >
            <picture>
              <source media="(min-width: 1024px)" srcSet={mascot} />
              <img
                src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="
                alt="All Phase Plumbing technician"
                aria-hidden="true"
                className="h-[420px] xl:h-[480px] w-auto object-contain drop-shadow-2xl select-none pointer-events-none"
                style={{ transform: "translateY(calc(2% + 6px))" }}
                loading="lazy"
                decoding="async"
                width={380}
                height={480}
              />
            </picture>
          </div>
        </div>

        {/* ── Full-width form card, sits flush at the bottom of the hero ── */}
        <div id="book-now" className="mt-0 sm:mt-2 scroll-mt-20 w-full">
          <div
            className="relative rounded-t-2xl overflow-hidden"
            style={{
              background: "linear-gradient(150deg, #25497f 0%, #1E3A6E 45%, #15294e 100%)",
              boxShadow: "0 -4px 40px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.08)",
            }}
          >
            {/* Particle backdrop, drifts inside the form box */}
            <div className="absolute inset-0 z-0 pointer-events-none" aria-hidden="true">
              {showParticles && (
                <Particles
                  particleCount={particleCount}
                  particleSpread={13}
                  speed={0.45}
                  particleBaseSize={130}
                  sizeRandomness={1.1}
                  alphaParticles={true}
                  cameraDistance={20}
                  disableRotation={true}
                  moveParticlesOnHover={false}
                  particleColors={["#ffffff", "#eaf2ff", "#cfe0f9"]}
                  className="w-full h-full"
                />
              )}
            </div>

            {/* Form body, split into promo (left) + form (right) on large screens */}
            <div className="relative z-10 px-4 py-4 sm:px-8 sm:py-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:gap-8">
              {/* Contact promo (left column on lg) */}
              <div className="mb-4 lg:mb-0 text-white lg:border-r lg:border-white/25 lg:pr-6">
                <h2
                  className="text-[26px] sm:text-[37px] lg:text-[42px] font-bold leading-tight"
                  style={{ fontFamily: "Inter, sans-serif" }}
                >
                  Contact us today
                </h2>
                <p className="mt-2 text-[19px] sm:text-[22px] font-bold leading-snug text-white">
                  Same Day Service
                </p>
                <p className="hidden sm:block text-[16.5px] sm:text-[19px] font-semibold leading-snug mt-1">
                  Plumbing and Drain Cleaning
                </p>
                <p className="hidden sm:block text-[15px] font-normal text-white/85 mt-1">
                  When booked before 2pm, Monday &ndash; Friday
                </p>

                {/* Trust badges row */}
                <div className="hidden lg:flex flex-col gap-2 mt-5 pt-5 border-t border-white/20">
                  <div className="flex items-center gap-3 text-white">
                    <span className="inline-flex size-[31px] items-center justify-center rounded-full bg-white/15 text-[#F5C842] font-black">
                      ✓
                    </span>
                    <span className="text-[16.5px] font-semibold">Licensed &amp; Insured</span>
                  </div>
                  <div className="flex items-center gap-3 text-white">
                    <span className="inline-flex size-[31px] items-center justify-center rounded-full bg-white/15 text-[#F5C842] font-black">
                      ✓
                    </span>
                    <span className="text-[16.5px] font-semibold">Available 24/7</span>
                  </div>
                  <div className="flex items-center gap-3 text-white">
                    <span className="inline-flex size-[31px] items-center justify-center rounded-full bg-white/15 text-[#F5C842] font-black">
                      ✓
                    </span>
                    <span className="text-[16.5px] font-semibold">Serving Seattle Since 1989</span>
                  </div>
                </div>

                <a
                  href={opts.phone_href}
                  className="hidden lg:inline-flex items-center gap-2.5 mt-5 px-[18px] py-3 rounded-lg bg-white/15 hover:bg-white/25 transition-colors font-bold text-white text-[19px]"
                >
                  <Phone className="size-[22px]" />
                  {opts.phone}
                </a>
              </div>

              {/* Form (right column on lg) */}
              <div>
                <form
                  data-gtm-form="quote_request"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const form = e.currentTarget;
                    const services = servicePicker.resolve();
                    if (!services) return;
                    if (await captcha.verify()) {
                      const outOfArea = !isServedZip(zip);
                      await submitLeadFromForm(form, {
                        source: "Homepage Hero",
                        serviceType,
                        service: services,
                        smsOptIn,
                        zip,
                        areaNote: outOfArea
                          ? "ZIP not on our served list: office to confirm service"
                          : undefined,
                      });
                      setSent(true);
                      servicePicker.reset();
                    }
                  }}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 items-stretch">
                    <input
                      type="text"
                      name="name"
                      placeholder="FULL NAME*"
                      required
                      className="rounded-lg border-2 border-[#1E3A6E] bg-white px-3.5 py-2.5 sm:px-4 sm:py-3.5 text-[14px] sm:text-[15px] font-semibold text-[#1E3A6E] placeholder:text-gray-400 placeholder:font-semibold focus:outline-none focus:ring-2 focus:ring-[#1E3A6E] transition-shadow"
                    />

                    <input
                      type="tel"
                      name="phone"
                      placeholder="PHONE*"
                      required
                      className="rounded-lg border-2 border-[#1E3A6E] bg-white px-3.5 py-2.5 sm:px-4 sm:py-3.5 text-[14px] sm:text-[15px] font-semibold text-[#1E3A6E] placeholder:text-gray-400 placeholder:font-semibold focus:outline-none focus:ring-2 focus:ring-[#1E3A6E] transition-shadow"
                    />

                    <input
                      type="email"
                      name="email"
                      placeholder="EMAIL*"
                      required
                      className="rounded-lg border-2 border-[#1E3A6E] bg-white px-3.5 py-2.5 sm:px-4 sm:py-3.5 text-[14px] sm:text-[15px] font-semibold text-[#1E3A6E] placeholder:text-gray-400 placeholder:font-semibold focus:outline-none focus:ring-2 focus:ring-[#1E3A6E] transition-shadow"
                    />

                    <ZipCombobox
                      name="zip"
                      value={zip}
                      onChange={setZip}
                      className="rounded-lg border-2 border-[#1E3A6E] bg-white px-3.5 py-2.5 sm:px-4 sm:py-3.5 text-[14px] sm:text-[15px] font-semibold text-[#1E3A6E] placeholder:text-gray-400 placeholder:font-semibold focus:outline-none focus:ring-2 focus:ring-[#1E3A6E] transition-shadow"
                    />
                  </div>

                  {/* Service picker — icon-button MCQ, multi-select, with a
                     Residential/Commercial toggle above it (the old <select>
                     only ever showed the residential list; this makes the
                     commercial one actually reachable). */}
                  <div className="mt-3 sm:mt-3.5">
                    <div className="mb-2 flex gap-2">
                      {(["residential", "commercial"] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => {
                            setServiceType(t);
                            servicePicker.reset();
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-[12px] sm:text-[13px] font-bold uppercase tracking-wide transition-all ${
                            serviceType === t
                              ? "border-[#F5C842] bg-[#F5C842] text-[#1E3A6E]"
                              : "border-white/30 bg-white/5 text-white/80 hover:bg-white/10"
                          }`}
                        >
                          {t === "residential" ? (
                            <Home className="size-3.5" strokeWidth={2.5} />
                          ) : (
                            <Building2 className="size-3.5" strokeWidth={2.5} />
                          )}
                          {t === "residential" ? "Residential" : "Commercial"}
                        </button>
                      ))}
                    </div>
                    <ServicePicker
                      options={
                        serviceType === "residential" ? RESIDENTIAL_SERVICES : COMMERCIAL_SERVICES
                      }
                      selected={servicePicker.selected}
                      onToggle={servicePicker.toggle}
                      otherText={servicePicker.otherText}
                      onOtherTextChange={servicePicker.setOtherText}
                      error={servicePicker.error}
                      ariaLabel="Service needed"
                      columns="grid-cols-3 sm:grid-cols-4 lg:grid-cols-6"
                    />
                  </div>

                  <div className="mt-3.5 sm:mt-4 flex flex-col items-center gap-3">
                    <Recaptcha ref={captcha.ref} onVerify={captcha.setToken} />
                    {captcha.error && (
                      <p className="text-[13px] font-semibold text-red-300">
                        Please confirm you're not a robot to continue.
                      </p>
                    )}
                    <CallConsent />
                    <StarBorder
                      type="submit"
                      color="#F5C842"
                      className="inline-block active:scale-[0.98] transition-all"
                      innerClassName="font-bold px-8 py-2.5 text-[17px] sm:px-16 sm:py-3 sm:text-[22px]"
                      innerStyle={{
                        background: "#F5C842",
                        color: "#1E3A6E",
                        border: "2px solid #1E3A6E",
                      }}
                    >
                      Send Request
                    </StarBorder>
                    {sent && (
                      <p className="text-[14px] font-bold text-white text-center bg-white/10 px-5 py-2.5 rounded-xl border border-white/20">
                        ✓ Thanks, we'll be in touch shortly.
                      </p>
                    )}
                  </div>

                  {/* SMS opt-in */}
                  <div className="mt-3 flex items-start gap-2">
                    <input
                      id="sms-optin"
                      type="checkbox"
                      checked={smsOptIn}
                      onChange={(e) => setSmsOptIn(e.target.checked)}
                      className="mt-1 size-4 rounded border-white accent-[#1E3A6E] cursor-pointer shrink-0"
                    />
                    <label
                      htmlFor="sms-optin"
                      className="text-[12px] sm:text-[13px] text-white cursor-pointer leading-relaxed"
                    >
                      By submitting this form and signing up for texts, you consent to receive
                      messages from All Phase Plumbing at the number provided regarding your
                      request, updates about appointments and services or promotions and offers,
                      including messages sent by autodialer. Consent is not a condition of purchase.
                      Msg &amp; data rates may apply. Msg frequency varies. Unsubscribe at any time
                      by replying STOP. Reply HELP for help.
                    </label>
                  </div>

                  <p className="mt-3 text-[12px] sm:text-[13px] text-white/75 leading-relaxed border-t border-white/15 pt-2.5">
                    By entering your email address, you agree to receive emails about services,
                    updates or promotions, and you agree to our{" "}
                    <a href="/about" className="underline hover:text-white">
                      Terms
                    </a>{" "}
                    and{" "}
                    <a href="/about" className="underline hover:text-white">
                      Privacy Policy
                    </a>
                    . You may unsubscribe at any time.
                  </p>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
