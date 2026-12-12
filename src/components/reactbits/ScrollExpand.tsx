import { useEffect, useRef, type ReactNode } from 'react';

// Adapted from React Bits ScrollExpand. Native document scroll drives the
// source component's eased clip and zoom directly on the responsive figure.
export function ScrollExpand({ children }: { children: ReactNode }) {
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = container.current;
    if (!frame) return;
    const preference = matchMedia('(prefers-reduced-motion: no-preference)');
    let tick = 0;
    let visible = false;
    function paint() {
      tick = 0;
      if (!frame) return;
      if (!preference.matches) {
        frame.style.removeProperty('--figure-reveal');
        return;
      }
      const position = frame.getBoundingClientRect().top;
      const t = Math.max(0, Math.min(1, (innerHeight * .88 - position) / (innerHeight * .72)));
      frame.style.setProperty('--figure-reveal', String(1 - t * t * (3 - 2 * t)));
    }
    function schedule() {
      if (visible && !tick && preference.matches) tick = requestAnimationFrame(paint);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) paint();
    });
    observer.observe(frame);
    preference.addEventListener('change', paint);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(tick);
      preference.removeEventListener('change', paint);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);
  return <div className="scroll-expand" ref={container}><div className="scroll-expand-media">{children}</div></div>;
}
