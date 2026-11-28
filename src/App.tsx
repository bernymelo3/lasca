import { useCallback, useEffect, useState } from "react";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Story } from "./components/Story";
import { Flavors } from "./components/Flavors";
import { Care } from "./components/Care";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { PrivacyBar, PrivacySection } from "./components/Privacy";
import { ProductView } from "./components/ProductView";
import { Intro } from "./components/Intro";
import { useI18n } from "./i18n";
import { getProduct } from "./data/products";

const isBrowser = typeof window !== "undefined";

function readProductId() {
  if (!isBrowser) return null;
  const match = window.location.hash.match(/^#produto\/([\w-]+)$/);
  return match?.[1] ?? null;
}

function isPrivacyPage() {
  if (!isBrowser) return false;
  return window.location.hash === "#privacidade";
}

function jump(hash: string) {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  if (hash && !hash.startsWith("#produto/") && hash !== "#privacidade") {
    if (hash === "#top") {
      root.scrollTop = 0;
      document.body.scrollTop = 0;
    } else {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    }
  } else {
    root.scrollTop = 0;
    document.body.scrollTop = 0;
  }
  root.style.scrollBehavior = previous;
}

function shouldShowIntro() {
  if (!isBrowser) return false;
  if (window.location.hash) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return sessionStorage.getItem("lasca-intro") !== "1";
  } catch {
    return true;
  }
}

export default function App() {
  const { t } = useI18n();
  const [productId, setProductId] = useState(readProductId);
  const [privacyOn, setPrivacyOn] = useState(isPrivacyPage);
  const [introOn, setIntroOn] = useState(shouldShowIntro);
  const [logoOn, setLogoOn] = useState(() => !shouldShowIntro());
  const openIntro = useCallback(() => setLogoOn(true), []);
  const finishIntro = useCallback(() => {
    try {
      sessionStorage.setItem("lasca-intro", "1");
    } catch {
      // Ignore storage restrictions
    }
    setLogoOn(true);
    setIntroOn(false);
  }, []);

  useEffect(() => {
    document.documentElement.classList.remove("pending");
  }, []);

  useEffect(() => {
    // The cover over the prerendered page stays until the intro starts to open (or never ran).
    if (logoOn) document.documentElement.classList.remove("intro-pending");
  }, [logoOn]);

  useEffect(() => {
    let popped = false;
    let homeScroll: number | null = null;
    // The browser's own restoration runs before the home view has re-mounted, so it lands at the top.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    const apply = () => {
      const id = readProductId();
      const privacy = isPrivacyPage();
      const hash = window.location.hash;
      // Coming back from a product or the data notice returns to where the reader left the home page, whatever anchor is in the URL.
      const restoreHome = popped && !id && !privacy && homeScroll !== null;
      const target = homeScroll ?? 0;
      if (restoreHome) homeScroll = null;
      popped = false;
      setProductId(id);
      setPrivacyOn(privacy);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (restoreHome) {
            const root = document.documentElement;
            const previous = root.style.scrollBehavior;
            root.style.scrollBehavior = "auto";
            root.scrollTop = target;
            document.body.scrollTop = target;
            root.style.scrollBehavior = previous;
            return;
          }
          jump(id || privacy ? "" : hash);
        });
      });
    };
    const onPop = () => {
      popped = true;
    };
    const onDocClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement | null)?.closest?.("a");
      if (!link) return;
      const href = link.getAttribute("href");
      if (!href?.startsWith("#")) return;
      if ((href.startsWith("#produto/") || href === "#privacidade") && !readProductId() && !isPrivacyPage()) {
        homeScroll = window.scrollY;
      }
      if (href === window.location.hash) {
        requestAnimationFrame(() => jump(href));
      }
    };
    apply();
    window.addEventListener("hashchange", apply);
    window.addEventListener("popstate", onPop);
    document.addEventListener("click", onDocClick);
    return () => {
      window.removeEventListener("hashchange", apply);
      window.removeEventListener("popstate", onPop);
      document.removeEventListener("click", onDocClick);
    };
  }, []);

  const product = productId ? getProduct(productId) : undefined;

  return (
    <div className="relative">
      {introOn && <Intro onOpening={openIntro} onDone={finishIntro} />}
      <Nav logoVisible={logoOn} />
      <main>
        {privacyOn ? (
          <PrivacySection />
        ) : product ? (
          <ProductView product={product} />
        ) : productId ? (
          <section className="grid min-h-screen place-items-center px-6 text-center">
            <div>
              <p className="font-display text-5xl text-brand-brown">{t.missing}</p>
              <a href="#top" className="mt-6 inline-block text-sm uppercase tracking-[0.2em] text-brand-brown">
                {t.back}
              </a>
            </div>
          </section>
        ) : (
          <>
            <Hero videosOn={!introOn} />
            <Story />
            <Flavors />
            <Care />
            <Contact />
          </>
        )}
      </main>
      <Footer />
      {!introOn && !privacyOn && <PrivacyBar />}
    </div>
  );
}
