import { useState, useEffect, useRef } from "react";
import vanImg from "@/assets/van.webp";
import { useSiteOptions } from "@/hooks/use-site-options";
import { StarBorder } from "@/components/ui/StarBorder";
import { Recaptcha } from "@/components/ui/Recaptcha";
import { useRecaptchaGate } from "@/hooks/use-recaptcha-gate";
import { CallConsent } from "@/components/ui/call-consent";
import { submitLeadFromForm } from "@/lib/lead-form";
import { ServicePicker } from "@/components/ui/ServicePicker";
import { useServicePicker } from "@/hooks/use-service-picker";
import { RESIDENTIAL_SERVICES } from "@/data/service-options";

export function CTABanner() {
  const opts = useSiteOptions();
  const servicePicker = useServicePicker();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [isAnimated, setIsAnimated] = useState(false);
  /* The decorative Unsplash backdrop only starts downloading once the section
     is within ~600px of the viewport — it must not compete with above-the-fold
     resources at page load. */
  const [bgReady, setBgReady] = useState(false);
  const [sent, setSent] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const captcha = useRecaptchaGate();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsAnimated(true);
      },
      { threshold: 0.15 },
    );
    const bgObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setBgReady(true);
          bgObserver.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    const current = sectionRef.current;
    if (current) {
      observer.observe(current);
      bgObserver.observe(current);
    }
    return () => {
      if (current) observer.unobserve(current);
      bgObserver.disconnect();
    };
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const el = e.currentTarget as HTMLFormElement;
    const services = servicePicker.resolve();
    if (!services) return;
    if (await captcha.verify()) {
      await submitLeadFromForm(el, {
        source: "CTA Banner",
        name: form.name,
        email: form.email,
        phone: form.phone,
        service: services,
      });
      setSent(true);
      servicePicker.reset();
    }
  }

  const inputCls =
    "border border-gray-200 rounded-lg px-4 py-2.5 w-full focus:outline-none focus:ring-2 focus:ring-[#1E3A6E] text-[15px] sm:text-[16px] bg-white text-gray-800 transition-shadow hover:border-gray-300 focus:shadow-md";

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-[580px] sm:min-h-[660px] flex items-end overflow-hidden pt-16 sm:pt-20 pb-28 sm:pb-32 md:pb-36 border-b border-white"
      style={{
        /* Sits behind a ~90% dark navy overlay, so low quality/width is
           imperceptible — keep this image small for mobile payload. */
        backgroundColor: "#0a1628",
        backgroundImage: bgReady
          ? `url('https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&q=40&fm=webp')`
          : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center 40%",
      }}
    >
      {/* Dark premium indigo glass overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#070f1e]/90 via-[#0a1628]/85 to-[#0d1e36]/90" />

      {/* Decorative ambient glowing grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b12_1px,transparent_1px),linear-gradient(to_bottom,#1e293b12_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none opacity-40" />

      {/* Ground road */}
      <div className="absolute bottom-0 left-0 w-full h-24 sm:h-28 md:h-32 bg-[#1e293b] border-t-[6px] border-[#475569] z-0 shadow-[inset_0_8px_16px_rgba(0,0,0,0.4)] overflow-hidden flex items-center">
        <div className="w-full h-1 border-t-4 border-dashed border-[#facc15] opacity-60 relative">
          <div className="absolute inset-0 bg-repeat-x w-[200%] animate-[infinite-scroll_20s_linear_infinite]" />
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-6 lg:gap-[20px] items-end lg:translate-x-[10%]">
          {/* Left Column, van slides in from left, sits flush against the form */}
          <div className="flex flex-col justify-end items-center lg:items-end relative select-none overflow-visible min-w-0">
            <div
              className={`w-[454px] sm:w-[551px] lg:w-[530px] xl:w-[640px] 2xl:w-[780px] transition-opacity duration-300
                          mb-[-28px] sm:mb-[-30px] md:mb-[-32px] ${
                            isAnimated ? "animate-van-slide opacity-100" : "opacity-0"
                          }`}
              style={{ willChange: "transform, opacity" }}
            >
              <img
                src={vanImg}
                alt="All Phase Plumbing service van"
                className="w-full h-auto object-contain drop-shadow-[0_16px_32px_rgba(0,0,0,0.55)]"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>

          {/* Right Column, contact card */}
          <div className="w-full flex justify-center lg:justify-end self-center lg:w-[470px] xl:w-[550px] 2xl:w-[620px]">
            <div className="bg-white rounded-2xl shadow-2xl border-2 border-[#1E3A7B]/20 w-full max-w-[720px] hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)] transition-all duration-300 overflow-hidden">
              {/* Blue gradient header strip */}
              <div
                className="px-6 sm:px-8 py-4 sm:py-5"
                style={{ background: "linear-gradient(135deg, #1E3A6E 0%, #6B9FE4 100%)" }}
              >
                <h2 className="text-[26px] sm:text-[32px] font-bold text-white text-center">
                  {opts.cta_heading}
                </h2>
                <p className="text-[#FFB800] font-semibold text-[16px] sm:text-[19px] mt-1 text-center">
                  {opts.cta_subheading}
                </p>
              </div>

              <div className="p-5 sm:p-6">
                <p className="text-gray-600 text-[14px] sm:text-[15px] mb-3">{opts.cta_body}</p>

                <form data-gtm-form="quote_request" onSubmit={handleSubmit} className="space-y-3">
                  <input
                    type="text"
                    name="name"
                    placeholder="Full Name"
                    value={form.name}
                    onChange={handleChange}
                    className={inputCls}
                    required
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="email"
                      name="email"
                      placeholder="Email"
                      value={form.email}
                      onChange={handleChange}
                      className={inputCls}
                      required
                    />
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Phone"
                      value={form.phone}
                      onChange={handleChange}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <p className="text-gray-500 text-[13px] font-semibold mb-1.5">Service needed</p>
                    <ServicePicker
                      options={RESIDENTIAL_SERVICES}
                      selected={servicePicker.selected}
                      onToggle={servicePicker.toggle}
                      otherText={servicePicker.otherText}
                      onOtherTextChange={servicePicker.setOtherText}
                      error={servicePicker.error}
                      theme="light"
                      ariaLabel="Service needed"
                      columns="grid-cols-3 sm:grid-cols-4"
                    />
                  </div>

                  <Recaptcha ref={captcha.ref} onVerify={captcha.setToken} />
                  {captcha.error && (
                    <p className="text-[13px] font-semibold text-red-600">
                      Please confirm you're not a robot to continue.
                    </p>
                  )}
                  <CallConsent className="text-gray-500" />
                  <p className="text-[12px] leading-snug text-gray-500">
                    By submitting this form and signing up for texts, you consent to receive
                    messages from All Phase Plumbing. Msg &amp; data rates may apply. Reply STOP to
                    unsubscribe. Reply HELP for help.
                  </p>
                  <StarBorder
                    type="submit"
                    className="block w-full active:scale-[0.98] transition-all"
                    innerClassName="text-[16px] sm:text-[18px] font-bold text-white tracking-widest w-full"
                    innerStyle={{
                      background: "linear-gradient(135deg, #1E3A6E 0%, #6B9FE4 100%)",
                      border: "none",
                      padding: "11px 20px",
                    }}
                  >
                    CONTACT US TODAY
                  </StarBorder>
                  {sent && (
                    <p className="text-[14px] font-bold text-[#1E3A6E] text-center bg-[#1E3A6E]/10 px-5 py-2.5 rounded-lg">
                      ✓ Thanks, we'll be in touch shortly.
                    </p>
                  )}
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
