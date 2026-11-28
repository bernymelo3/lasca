import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { getProduct } from "@/data/products";
import { heroShots } from "@/data/heroShots";
import { useI18n } from "@/i18n";
import { alphaVideoSrc, useAlphaKind } from "@/lib/alphaVideo";
import { heroSizes, heroSrcSet } from "@/lib/images";

// Runs before paint in the browser; on the server (prerender) it is a no-op without React's warning.
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Hero({ videosOn = true }: { videosOn?: boolean }) {
  const { localize } = useI18n();
  const trackRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLHeadingElement>(null);
  const shotRefs = useRef<Array<HTMLElement | null>>([]);
  const [ready, setReady] = useState<Record<string, boolean>>({});
  const [armed, setArmed] = useState(0);
  const motion = useAlphaKind();

  useEffect(() => {
    if (!videosOn || !motion) {
      setArmed(0);
      return;
    }
    // Let the stills and the wordmark paint first; decoding alpha video competes with them for the main thread.
    let idle = 0;
    let timer = 0;
    const arm = () => {
      const ric = window.requestIdleCallback;
      if (ric) idle = ric(() => setArmed(1), { timeout: 1200 });
      else timer = window.setTimeout(() => setArmed(1), 200);
    };
    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });
    return () => {
      window.removeEventListener("load", arm);
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
  }, [videosOn, motion]);

  useBrowserLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mq = window.matchMedia("(max-width: 767px)");
    let frame = 0;
    let lastProgress = -1;
    let lastNarrow = mq.matches;

    const paint = (progress: number, narrow: boolean) => {
      const eased = progress * progress * (3 - 2 * progress);
      if (wordRef.current) {
        const shift = narrow ? 0 : eased * 4;
        wordRef.current.style.transform = shift
          ? `translate3d(calc(-50% + ${shift}vw), 0, 0)`
          : "translate3d(-50%, 0, 0)";
      }
      heroShots.forEach((shot, i) => {
        const el = shotRefs.current[i];
        if (!el) return;
        if (narrow) {
          const lift = 6 + (i % 3) * 4;
          const tilt = shot.rotate * 0.35 + eased * (i % 2 === 0 ? 2.5 : -2.5);
          el.style.transform = eased
            ? `translate3d(0, ${-eased * lift}vh, 0) rotate(${tilt}deg)`
            : `translate3d(0, 0, 0) rotate(${shot.rotate * 0.35}deg)`;
          return;
        }
        const drift = 8 + shot.shift * 0.16;
        el.style.transform = eased
          ? `translate3d(${-eased * drift}vw, ${eased * -2}vh, 0) rotate(${shot.rotate}deg)`
          : `rotate(${shot.rotate}deg)`;
      });
    };

    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      const total = track.offsetHeight - window.innerHeight;
      const scrolled = Math.min(Math.max(-track.getBoundingClientRect().top, 0), Math.max(total, 0));
      const progress = total > 0 ? scrolled / total : 0;
      const narrow = mq.matches;
      if (progress === lastProgress && narrow === lastNarrow) return;
      lastProgress = progress;
      lastNarrow = narrow;
      paint(progress, narrow);
    };

    measure();
    if (reduce) return;

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const root = trackRef.current;
    if (!root) return;
    let visible = true;
    const videos = () => [...root.querySelectorAll("video")];
    const play = () => {
      if (!visible) return;
      videos().forEach((video) => {
        video.defaultMuted = true;
        video.muted = true;
        if (video.paused) video.play().catch(() => {});
      });
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) play();
        else videos().forEach((video) => video.pause());
      },
      { threshold: 0.05 },
    );
    observer.observe(root);
    play();
    window.addEventListener("touchstart", play, { passive: true, once: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("touchstart", play);
    };
  }, [armed, videosOn]);

  return (
    <section
      id="top"
      ref={trackRef}
      className="relative h-screen motion-safe:h-[145vh] md:motion-safe:h-[220vh]"
    >
      <div className="sticky top-0 h-screen overflow-hidden bg-background supports-[height:100svh]:h-[100svh]">
        <div className="absolute inset-x-0 bottom-0 h-[40%] bg-brand-brown-deep md:h-[48%]" />

        <h1
          ref={wordRef}
          className="pointer-events-none absolute bottom-[2vw] left-1/2 z-10 whitespace-nowrap font-display text-[34vw] font-medium leading-[0.72] tracking-[-0.07em] text-brand-cream md:bottom-[-0.18em] md:text-[32vw] md:leading-[0.78] md:tracking-[-0.06em]"
          style={{ transform: "translate3d(-50%, 0, 0)" }}
        >
          LASCA
        </h1>

        {heroShots.map((shot, i) => {
          const product = getProduct(shot.id);
          const label = product ? localize(product).name : shot.alt;
          const showVideo = Boolean(motion && videosOn && i < armed);
          return (
            <a
              key={shot.id}
              href={`#produto/${shot.id}`}
              ref={(node) => {
                shotRefs.current[i] = node;
              }}
              aria-label={label}
              className="cutout-shadow absolute left-[var(--ls)] top-[var(--ts)] z-20 block w-[var(--ws)] rotate-[var(--rs)] will-change-transform md:left-[var(--l)] md:top-[var(--t)] md:w-[var(--w)] md:rotate-[var(--r)] drop-shadow-[0_18px_10px_rgba(40,24,14,0.2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-brown"
              // Both layouts live in CSS so the prerendered HTML is already right on phones and desktops.
              style={
                {
                  "--t": shot.top,
                  "--l": shot.left,
                  "--w": shot.mdWidth,
                  "--r": `${shot.rotate}deg`,
                  "--ts": shot.phone.top,
                  "--ls": shot.phone.left,
                  "--ws": shot.phone.width,
                  "--rs": `${shot.rotate * 0.35}deg`,
                } as CSSProperties
              }
            >
              {showVideo && motion ? (
                <>
                  {!ready[shot.id] && (
                    <img
                      src={shot.src}
                      srcSet={heroSrcSet(shot.src)}
                      sizes={heroSizes}
                      alt=""
                      width={960}
                      height={640}
                      decoding="async"
                      {...{ fetchpriority: i === 0 ? "high" : "low" }}
                      className="block h-auto w-full"
                      draggable={false}
                    />
                  )}
                  <video
                    src={alphaVideoSrc(shot.video, motion)}
                    width={960}
                    height={640}
                    muted
                    loop
                    playsInline
                    preload="none"
                    aria-hidden
                    onLoadedData={(e) => {
                      const video = e.currentTarget;
                      video.defaultMuted = true;
                      video.muted = true;
                      video.play().catch(() => {});
                    }}
                    onPlaying={() => {
                      setReady((prev) => (prev[shot.id] ? prev : { ...prev, [shot.id]: true }));
                      setArmed((count) => Math.max(count, i + 2));
                    }}
                    className={
                      ready[shot.id]
                        ? "cutout-video block h-auto w-full bg-transparent"
                        : "cutout-video pointer-events-none absolute inset-0 h-full w-full bg-transparent opacity-0"
                    }
                  />
                </>
              ) : (
                <img
                  src={shot.src}
                  srcSet={heroSrcSet(shot.src)}
                  sizes={heroSizes}
                  alt=""
                  width={960}
                  height={640}
                  decoding="async"
                  {...{ fetchpriority: i === 0 ? "high" : "low" }}
                  className="block h-auto w-full"
                  draggable={false}
                />
              )}
            </a>
          );
        })}
      </div>
    </section>
  );
}
