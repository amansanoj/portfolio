import { useState } from 'react';

export function Keralam() {
  const [show, setShow] = useState(false);
  return <button type="button" className="keralam" aria-pressed={show}
    aria-label="Keralam in Malayalam" aria-describedby="malayalam"
    onPointerEnter={e => { if (e.pointerType === 'mouse') setShow(true); }}
    onPointerLeave={e => { if (e.pointerType === 'mouse') setShow(false); }}
    onClick={() => setShow(value => !value)}
    onBlur={() => setShow(false)}
    onKeyDown={e => { if (e.key === 'Escape') setShow(false); }}>
    <span>Keralam</span><span lang="ml" id="malayalam">കേരളം</span>
  </button>;
}
