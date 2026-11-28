export function heroSrcSet(src: string) {
  const base = src.replace(/\.webp$/i, "");
  return `${base}-480.webp 480w, ${base}-800.webp 800w, ${base}.webp 960w`;
}

export const heroSizes = "(max-width: 767px) 52vw, 36vw";
export const flavorSizes = "(max-width: 767px) min(70vw, 280px), 46vw";
export const thumbSizes = "(max-width: 768px) 160px, 208px";
