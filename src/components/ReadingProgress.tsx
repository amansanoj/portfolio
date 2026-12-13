import { useEffect } from 'react';
import { useMotionValue } from 'motion/react';
import { ScrollProgress } from './magicui/scroll-progress';

export function ReadingProgress() {
  const progress = useMotionValue(0);
  useEffect(() => {
    const body = document.querySelector('.post-body');
    if (!body) return;
    let frame = 0;
    function update() {
      frame = 0;
      const rect = body!.getBoundingClientRect();
      const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      // Only count prose. A short body is complete once its end is visible.
      const distance = rect.height - (innerHeight - inset);
      const fraction = rect.bottom <= innerHeight + 1 ? 1
        : distance <= 0 ? 0 : (inset - rect.top) / distance;
      progress.set(Math.max(0, Math.min(1, fraction)));
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);
    resize.observe(body);
    const events = ['scroll', 'resize', 'pageshow'];
    events.forEach(event => addEventListener(event, schedule, { passive: true }));
    update();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      events.forEach(event => removeEventListener(event, schedule));
    };
  }, [progress]);
  return <ScrollProgress className="reading-progress" aria-hidden="true" progress={progress}/>;
}
