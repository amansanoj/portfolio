import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { annotate } from 'rough-notation';

export function Highlighter({ children }: { children: ReactNode }) {
  const target = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const element = target.current!;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const annotation = annotate(element, {
      type: 'highlight', color: 'var(--highlight-color)', iterations: 1, multiline: true,
      animationDuration: parseFloat(getComputedStyle(element).getPropertyValue('--expressive')),
    });
    let shown = false;
    const show = () => {
      intersection.disconnect();
      annotation.animate = !shown && !preference.matches;
      annotation.show();
      shown = true;
    };
    const intersection = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) show();
    });
    if (preference.matches) show();
    else intersection.observe(element);
    preference.addEventListener('change', show);

    // Redraw only when wrapping changes, never for scrolling or pointer movement.
    const container = element.closest('.post-body');
    let width = container?.getBoundingClientRect().width;
    const resize = new ResizeObserver(() => {
      const next = container?.getBoundingClientRect().width;
      if (shown && next !== width) show();
      width = next;
    });
    if (container) resize.observe(container);
    return () => {
      preference.removeEventListener('change', show);
      intersection.disconnect();
      resize.disconnect();
      annotation.remove();
    };
  }, []);
  return <span className="highlight-host relative">
    <span ref={target} className="relative bg-transparent">{children}</span>
  </span>;
}
