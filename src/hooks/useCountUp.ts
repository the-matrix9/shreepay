import { useLayoutEffect, useRef, useState } from 'react';

/**
 * Animates the numeric part of a pre-formatted value ("₹12,345.50", "42", "1.2K") from 0 to its final value.
 * The very last frame always shows the ORIGINAL string, so what the user finally sees is exactly what the server sent.
 */
export function useCountUp(value: string, enabled = true, durationMs = 800) {
  const [shown, setShown] = useState(value);
  const prev = useRef<string | null>(null);

  useLayoutEffect(() => {
    const m = /^(\D*?)(\d[\d,]*)(\.\d+)?(.*)$/.exec(value);
    const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!enabled || !m || reduce) { setShown(value); prev.current = value; return; }
    const [, pre, intPart, frac = '', post] = m;
    const target = Number(intPart.replace(/,/g, '') + frac);
    const decimals = frac ? frac.length - 1 : 0;
    const from = prev.current && prev.current !== value ? Number((/(\d[\d,]*(?:\.\d+)?)/.exec(prev.current)?.[1] ?? '0').replace(/,/g, '')) : 0;
    const fmt = new Intl.NumberFormat('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    setShown(pre + fmt.format(from) + post); // first frame starts at the old value, before paint
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3); // ease-out
      if (p < 1) {
        setShown(pre + fmt.format(from + (target - from) * eased) + post);
        raf = requestAnimationFrame(tick);
      } else {
        setShown(value);
        prev.current = value;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, enabled, durationMs]);

  return shown;
}
