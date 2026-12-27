import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { getSettings, motionOn, TEXT_SCALE } from '../settings/store.ts';

export function useWidth<T extends HTMLElement>(): [RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setW(el.clientWidth);
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

/** Element ekranga yaqinlashganda bir marta true bo‘ladi: og‘ir grafiklar keragida yuklanadi. */
export function useSeen<T extends HTMLElement>(margin = '250px'): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && setSeen(true), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [seen, margin]);
  return [ref, seen];
}

/** Sonni noldan (yoki oldingi qiymatdan) silliq sanab chiqadi. */
export function useCountUp(value: number, ms = 800): number {
  const [shown, setShown] = useState(() => (motionOn() ? 0 : value));
  const from = useRef(shown);
  useEffect(() => {
    if (!motionOn() || !Number.isFinite(value)) {
      from.current = value;
      setShown(value);
      return;
    }
    const start = performance.now();
    const a = from.current;
    let id = 0;
    const tick = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / ms)); // birinchi kadr vaqti `start`dan oldin bo‘lishi mumkin
      const v = a + (value - a) * (1 - (1 - t) ** 3);
      from.current = v;
      setShown(t === 1 ? value : v);
      if (t < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [value, ms]);
  return shown;
}

let canvas: CanvasRenderingContext2D | null = null;
export const fontPx = (px: number) => px * TEXT_SCALE[getSettings().text];
/** Matn kengligi (px): o‘q va yozuvlarga joy ajratish uchun. */
export function textWidth(s: string, px = 12): number {
  canvas ??= document.createElement('canvas').getContext('2d')!;
  canvas.font = `${fontPx(px)}px "Inter Variable", sans-serif`;
  return canvas.measureText(s).width * 1.04;
}
