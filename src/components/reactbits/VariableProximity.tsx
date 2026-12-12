// Adapted from DavidHDev/react-bits, TextAnimations/VariableProximity (see shared license).
import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import './VariableProximity.css';

export function VariableProximity({ text }: { text: string }) {
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function track({ currentTarget, clientX, clientY }: PointerEvent<HTMLSpanElement>) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const letters = Array.from(currentTarget.querySelectorAll('i'));
      const levels = letters.map(letter => {
        const { x, y, width, height } = letter.getBoundingClientRect();
        const distance = Math.hypot(clientX - x - width / 2, clientY - y - height / 2);
        return Math.exp(-((distance / Math.max(height, 1)) ** 2));
      });
      letters.forEach((letter, index) => letter.style.setProperty('--near', levels[index].toFixed(3)));
    });
  }

  function reset({ currentTarget }: PointerEvent<HTMLSpanElement>) {
    cancelAnimationFrame(frame.current);
    currentTarget.querySelectorAll('i').forEach(letter => letter.style.removeProperty('--near'));
  }

  return (
    <span className="proximity" onPointerMove={track} onPointerDown={track}
      onPointerLeave={reset} onPointerCancel={reset} onPointerUp={event => {
        if (event.pointerType !== 'mouse') reset(event);
      }}>
      {text.split(' ').map((word, index) => (
        <span key={index}>{index > 0 && ' '}<span className="proximity-word">
          {Array.from(word, (letter, i) => <i key={i} data-letter={letter}><b style={{ '--order': index * 4 + i } as CSSProperties}>{letter}</b></i>)}
        </span></span>
      ))}
    </span>
  );
}
