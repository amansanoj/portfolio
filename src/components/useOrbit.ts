import { useEffect, useRef, useState, type PointerEvent } from 'react';

// Distances are measured in project spacings. Only the DOM positions wrap.
// Keeping the trajectory unbounded makes a reversal through zero continuous.
const motion = { frequency: 17, damping: .86, horizon: .105, threshold: .16, pitch: .88 };
const wrap = (value: number, count: number) => ((value % count) + count) % count;
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

type Drag = {
  id: number; x: number; y: number; pitch: number; from: number;
  last: number; time: number; velocity: number;
};

export function useOrbit(count: number) {
  const [index, select] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const dragged = useRef(false);
  const state = useRef({ position: 0, target: 0, velocity: 0, frame: 0, time: 0, reduced: false });

  function paint() {
    const el = track.current;
    if (!el) return;
    const { position, target } = state.current;
    for (let i = 0; i < count; i++) {
      const slot = wrap(i - position + count / 2, count) - count / 2;
      const slide = el.children[i] as HTMLElement;
      slide.style.setProperty('--slot', slot.toFixed(4));
    }
    el.style.setProperty('--travel', clamp(target - position, 1).toFixed(3));
  }

  function settle() {
    const s = state.current;
    cancelAnimationFrame(s.frame);
    s.frame = s.velocity = 0;
    s.position = s.target;
    track.current?.removeAttribute('data-moving');
    paint();
  }

  function tick(now: number) {
    const s = state.current;
    s.frame = 0;
    if (drag.current && dragged.current) { paint(); return; }
    // Exact underdamped response with nonzero release velocity. Unlike a fixed
    // per-frame lerp, the same elapsed time gives the same pose at 60 and 120 Hz.
    const dt = Math.max(0, (now - s.time) / 1000);
    s.time = now;
    const a = motion.frequency * motion.damping;
    const w = Math.sqrt(motion.frequency ** 2 - a ** 2);
    const diff = s.position - s.target;
    const b = (s.velocity + a * diff) / w;
    const sine = Math.sin(w * dt), cosine = Math.cos(w * dt);
    const decay = Math.exp(-a * dt);
    const offset = decay * (diff * cosine + b * sine);
    s.velocity = decay * w * (b * cosine - diff * sine) - a * offset;
    s.position = s.target + offset;
    if (Math.abs(offset) < .0005 && Math.abs(s.velocity) < .012) return settle();
    paint();
    s.frame = requestAnimationFrame(tick);
  }

  function snap(target: number) {
    const s = state.current;
    drag.current = null;
    track.current?.removeAttribute('data-dragging');
    s.target = target;
    select(wrap(target, count));
    if (s.reduced || document.hidden) return settle();
    // Bound the backlog under sustained key repeat without changing the selected slug.
    if (Math.abs(s.target - s.position) > count) {
      s.target -= Math.sign(s.target - s.position) * count;
    }
    track.current?.setAttribute('data-moving', '');
    if (!s.frame) {
      s.time = performance.now();
      s.frame = requestAnimationFrame(tick);
    }
  }

  useEffect(() => {
    const s = state.current;
    const el = track.current!;
    const visibility = new IntersectionObserver(([entry]) => {
      el.toggleAttribute('data-onscreen', entry.isIntersecting);
      if (!entry.isIntersecting && s.frame && !drag.current) settle();
    });
    visibility.observe(el);
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      s.reduced = preference.matches;
      if (s.reduced || document.hidden) {
        drag.current = null;
        track.current?.removeAttribute('data-dragging');
        settle();
      }
    };
    sync();
    document.addEventListener('visibilitychange', sync);
    preference.addEventListener('change', sync);
    return () => {
      cancelAnimationFrame(s.frame);
      visibility.disconnect();
      document.removeEventListener('visibilitychange', sync);
      preference.removeEventListener('change', sync);
    };
  }, [count]);

  function start(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    dragged.current = false;
    const pitch = (e.currentTarget.children[0] as HTMLElement).offsetWidth * motion.pitch;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, pitch,
      from: state.current.position, last: e.clientX, time: e.timeStamp, velocity: 0 };
  }
  function pull(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current, s = state.current;
    if (!d || d.id !== e.pointerId || !e.buttons) return;
    const dx = d.x - e.clientX;
    if (!dragged.current) {
      if (Math.abs(dx) < 7 || Math.abs(dx) <= Math.abs(e.clientY - d.y)) return;
      dragged.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.setAttribute('data-dragging', '');
      cancelAnimationFrame(s.frame);
      s.frame = 0;
      d.from = s.position;
    }
    const dt = Math.max(1, e.timeStamp - d.time);
    const speed = (d.last - e.clientX) * 1000 / (dt * d.pitch);
    d.velocity += (clamp(speed, 6) - d.velocity) * (1 - Math.exp(-dt / 40));
    d.last = e.clientX;
    d.time = e.timeStamp;
    if (!s.reduced) {
      s.position = d.from + dx / d.pitch;
      if (!s.frame) s.frame = requestAnimationFrame(tick);
    }
  }
  function release(e: PointerEvent<HTMLDivElement>) {
    // A touch implicitly captures the image first. Its lost event bubbles
    // when the track takes over and must not cancel that very same drag.
    if (e.type === 'lostpointercapture' && e.target !== e.currentTarget) return;
    const d = drag.current, s = state.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!dragged.current) return;
    cancelAnimationFrame(s.frame);
    s.frame = 0;
    s.velocity = 0;
    if (e.type !== 'pointerup') return snap(s.target);
    const dx = (d.x - e.clientX) / d.pitch;
    s.velocity = d.velocity * Math.exp(-(e.timeStamp - d.time) / 65);
    const projected = d.from + dx + s.velocity * motion.horizon;
    const center = Math.round(d.from);
    const step = Math.abs(dx) >= motion.threshold || (Math.abs(dx) > .065 && Math.abs(s.velocity) > 1.6);
    const nearest = Math.round(projected);
    snap(step && nearest === center && dx * s.velocity >= 0 ? center + Math.sign(dx) : nearest);
  }
  return {
    index, track, dragged, move: (delta: number) => snap(state.current.target + delta),
    handlers: { onPointerDown: start, onPointerMove: pull, onPointerUp: release,
      onPointerCancel: release, onLostPointerCapture: release },
  };
}
