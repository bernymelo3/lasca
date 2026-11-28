import { useSyncExternalStore } from "react";

export type AlphaKind = "webm" | "mov";

const PHONE_QUERY = "(max-width: 767px)";

function playable(value: string) {
  return value === "probably" || value === "maybe";
}

/** HEVC-with-alpha `.mov` only where the engine is WebKit. Desktop Chromium can decode HEVC and still paint a black box. */
function wantsQuickTimeAlpha() {
  const ua = navigator.userAgent;
  const iOS =
    /iP(hone|ad|od)/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (iOS) return true;
  const chromium = /Chrome|Chromium|Edg\/|OPR\/|CriOS|FxiOS|EdgiOS/.test(ua);
  return /Safari\//.test(ua) && /AppleWebKit\//.test(ua) && !chromium;
}

function detect(): AlphaKind | null {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  const probe = document.createElement("video");
  const webmOk = playable(probe.canPlayType('video/webm; codecs="vp9"'));
  const qtHevcOk = playable(probe.canPlayType('video/quicktime; codecs="hvc1"'));
  const mp4HevcOk = playable(probe.canPlayType('video/mp4; codecs="hvc1"'));
  if (wantsQuickTimeAlpha() && (qtHevcOk || mp4HevcOk)) return "mov";
  if (webmOk) return "webm";
  return null;
}

let cached: AlphaKind | null | undefined;

/** Codec probing is the same for the whole visit, so it runs once instead of on every render. */
export function preferredAlphaKind(): AlphaKind | null {
  if (typeof document === "undefined") return null;
  if (cached === undefined) cached = detect();
  return cached;
}

/** Phones get a 480px WebM (about a quarter of the bytes and decode work); the clips never show wider than ~420 CSS px there. */
export function alphaVideoSrc(webm: string, kind: AlphaKind) {
  if (kind === "mov") return webm.replace(/\.webm$/i, ".mov");
  if (window.matchMedia(PHONE_QUERY).matches) return webm.replace(/\.webm$/i, "-sm.webm");
  return webm;
}

const noSubscribe = () => () => {};

/** Null while hydrating (the prerendered page has stills), then the real codec on the client. */
export function useAlphaKind(): AlphaKind | null {
  return useSyncExternalStore(noSubscribe, preferredAlphaKind, () => null);
}
