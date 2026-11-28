import { useEffect, useState } from "react";
import { Instagram, Mail } from "lucide-react";
import { useI18n } from "@/i18n";
import { storageGet, storageRemove, storageSet } from "@/lib/storage";
import { Reveal } from "./Reveal";

const EMAIL = "hi@lasca.pt";
const INSTAGRAM = "https://www.instagram.com/hi.lasca/";
const DRAFT_KEY = "lasca-contacto";

type Draft = { name: string; phone: string; email: string; message: string };

function readDraft(): Draft {
  const empty = { name: "", phone: "", email: "", message: "" };
  const raw = storageGet(sessionStorage, DRAFT_KEY);
  if (!raw) return empty;
  try {
    const parsed = JSON.parse(raw) as Partial<Draft>;
    return {
      name: typeof parsed.name === "string" ? parsed.name : "",
      phone: typeof parsed.phone === "string" ? parsed.phone : "",
      email: typeof parsed.email === "string" ? parsed.email : "",
      message: typeof parsed.message === "string" ? parsed.message : "",
    };
  } catch {
    return empty;
  }
}

export function Contact() {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [restored, setRestored] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    // Read the saved draft after mount: the prerendered page has an empty form and the first client render must match it.
    const draft = readDraft();
    setName(draft.name);
    setPhone(draft.phone);
    setEmail(draft.email);
    setMessage(draft.message);
    setRestored(true);
    const consumePending = () => {
      const pending = storageGet(sessionStorage, "lasca-pedido");
      if (!pending) return;
      storageRemove(sessionStorage, "lasca-pedido");
      setMessage(pending);
    };
    consumePending();
    window.addEventListener("hashchange", consumePending);
    return () => window.removeEventListener("hashchange", consumePending);
  }, []);

  useEffect(() => {
    if (!restored) return;
    storageSet(sessionStorage, DRAFT_KEY, JSON.stringify({ name, phone, email, message }));
  }, [restored, name, phone, email, message]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`${t.mailSubject} — ${name || "Lasca"}`);
    const body = encodeURIComponent(
      `${t.name}: ${name}\n${t.phone}: ${phone}\n${t.email}: ${email}\n\n${message}`
    );
    setSent(true);
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <section id="contacto" className="relative overflow-hidden bg-brand-brown-deep py-20 text-brand-cream md:py-28">
      <span
        aria-hidden
        data-mark={t.orderMark}
        className="mark-text pointer-events-none absolute -left-4 top-0 font-display text-[24vw] leading-none text-brand-cream/10"
      />
      <div className="relative mx-auto max-w-6xl px-4 md:px-10">
        <div>
          <div className="grid gap-10 md:grid-cols-2 md:gap-16">
            <Reveal>
              <p className="mb-5 text-xs uppercase tracking-[0.28em] text-brand-cream/70">
                {t.orderKicker}
              </p>
              <h2 className="font-display text-5xl leading-[0.9] md:text-7xl">
                {t.orderTitle}
              </h2>
              <p className="mt-5 max-w-md text-lg text-brand-cream/75">{t.orderBody}</p>

              <div className="mt-8 flex flex-col gap-3">
                <a
                  href={`mailto:${EMAIL}`}
                  className="inline-flex items-center gap-3 text-brand-cream transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-cream"
                >
                  <Mail className="h-5 w-5" strokeWidth={1.6} /> {EMAIL}
                </a>
                <a
                  href={INSTAGRAM}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-3 text-brand-cream transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-cream"
                >
                  <Instagram className="h-5 w-5" strokeWidth={1.6} /> @hi.lasca
                </a>
              </div>
            </Reveal>

            <Reveal delay={1}>
              <form onSubmit={onSubmit} className="flex flex-col gap-4">
                <label className="flex flex-col gap-2 text-sm">
                  {t.name}
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    autoComplete="name"
                    className="min-h-11 rounded-xl border border-brand-cream/20 bg-brand-cream/10 px-4 py-3 text-base text-brand-cream outline-none placeholder:text-brand-cream/70 focus:border-brand-cream focus-visible:ring-2 focus-visible:ring-brand-cream/60"
                    placeholder={t.namePh}
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm">
                  {t.phone}
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    autoComplete="tel"
                    inputMode="tel"
                    className="min-h-11 rounded-xl border border-brand-cream/20 bg-brand-cream/10 px-4 py-3 text-base text-brand-cream outline-none placeholder:text-brand-cream/70 focus:border-brand-cream focus-visible:ring-2 focus-visible:ring-brand-cream/60"
                    placeholder={t.phonePh}
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm">
                  {t.email}
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    className="min-h-11 rounded-xl border border-brand-cream/20 bg-brand-cream/10 px-4 py-3 text-base text-brand-cream outline-none placeholder:text-brand-cream/70 focus:border-brand-cream focus-visible:ring-2 focus-visible:ring-brand-cream/60"
                    placeholder={t.emailPh}
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm">
                  {t.request}
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    rows={4}
                    className="resize-none rounded-xl border border-brand-cream/20 bg-brand-cream/10 px-4 py-3 text-base text-brand-cream outline-none placeholder:text-brand-cream/70 focus:border-brand-cream focus-visible:ring-2 focus-visible:ring-brand-cream/60"
                    placeholder={t.requestPh}
                  />
                </label>
                <button
                  type="submit"
                  className="mt-2 rounded-full bg-brand-cream px-7 py-3.5 text-sm font-medium text-brand-brown-deep transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-cream"
                >
                  {t.send}
                </button>
                {sent && <p className="text-sm leading-relaxed text-brand-cream/90">{t.mailOpened}</p>}
              </form>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
