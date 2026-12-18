import { useEffect, useRef, useState } from 'react';

const steps: Record<string, [number, number]> = {
  ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24],
};

// The full-size image stays in flow. Only the clipped duplicate moves.
export function DialogLens({ src, alt }: { src: string; alt: string }) {
  const surface = useRef<HTMLDivElement>(null);
  const [touch, setTouch] = useState(() => matchMedia('(pointer: coarse)').matches);
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const media = matchMedia('(pointer: coarse)');
    const change = () => setTouch(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  useEffect(() => {
    if (!surface.current) return;
    const observer = new ResizeObserver(() => setPoint(null));
    observer.observe(surface.current);
    return () => observer.disconnect();
  }, [touch]);

  if (touch) return <img src={src} alt={alt}/>;
  function move(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse') return setTouch(true);
    const { left, top } = event.currentTarget.getBoundingClientRect();
    setPoint({ x: event.clientX - left, y: event.clientY - top });
  }

  return <div ref={surface} className="viewer-lens-surface" role="region" tabIndex={0}
    aria-label={`Magnify: ${alt || 'Image'}`} aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
    onPointerMove={move} onPointerEnter={move} onPointerLeave={() => setPoint(null)}
    onBlur={() => setPoint(null)} onKeyDown={event => {
      const step = steps[event.key];
      if (!step) return;
      event.preventDefault();
      const { width, height } = event.currentTarget.getBoundingClientRect();
      setPoint(previous => ({
        x: Math.max(0, Math.min(width, (previous?.x ?? width / 2) + step[0])),
        y: Math.max(0, Math.min(height, (previous?.y ?? height / 2) + step[1])),
      }));
    }}>
    <img src={src} alt={alt}/>
    {point && <div aria-hidden="true" style={{ clipPath: `circle(85px at ${point.x}px ${point.y}px)` }}>
      <img src={src} alt="" style={{ transform: 'scale(1.3)', transformOrigin: `${point.x}px ${point.y}px` }}/>
    </div>}
  </div>;
}
