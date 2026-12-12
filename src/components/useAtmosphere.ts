import { useEffect, useRef } from 'react';

// A single moving patch samples the fixed fifteen-pixel grid. The light and
// button pull share one frame, with no tracking work when the pointer is idle.
export function useAtmosphere() {
  const light = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const patch = light.current!;
    const hero = patch.parentElement!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, timer = 0;
    let magnet: HTMLElement | null = null;

    function reset() {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      patch.removeAttribute('data-lit');
      magnet?.style.removeProperty('translate');
      magnet = null;
    }
    function follow(e: PointerEvent) {
      if (!e.isPrimary || reduce.matches || document.hidden) return;
      if ((e.target as Element).closest('.orbit-track')) {
        reset();
        return;
      }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        const x = Math.round(e.clientX - rect.left);
        const y = Math.round(e.clientY - rect.top);
        const button = e.pointerType === 'mouse'
          ? (e.target as Element).closest<HTMLElement>('.orbit-links a:first-child, .orbit-controls button') : null;
        const box = button?.getBoundingClientRect();
        if (button !== magnet) magnet?.style.removeProperty('translate');
        magnet = button;
        if (button && box) {
          const dx = (e.clientX - box.left - box.width / 2) * (box.width > 70 ? .045 : .16);
          const dy = (e.clientY - box.top - box.height / 2) * .14;
          button.style.translate = dx + 'px ' + dy + 'px';
        }
        patch.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
        patch.style.backgroundPosition = 'center, ' + ((rect.width / 2 - x) % 15) + 'px ' + (-y % 15) + 'px';
        patch.setAttribute('data-lit', '');
        clearTimeout(timer);
        timer = window.setTimeout(reset, e.pointerType === 'touch' ? 450 : 1600);
      });
    }
    hero.addEventListener('pointermove', follow);
    hero.addEventListener('pointerdown', follow);
    hero.addEventListener('pointerleave', reset);
    window.addEventListener('scroll', reset, { passive: true });
    document.addEventListener('visibilitychange', reset);
    reduce.addEventListener('change', reset);
    return () => {
      reset();
      hero.removeEventListener('pointermove', follow);
      hero.removeEventListener('pointerdown', follow);
      hero.removeEventListener('pointerleave', reset);
      window.removeEventListener('scroll', reset);
      document.removeEventListener('visibilitychange', reset);
      reduce.removeEventListener('change', reset);
    };
  }, []);
  return light;
}
