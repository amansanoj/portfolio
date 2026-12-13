import { useEffect, useRef, useState } from 'react';
import { Check, Copy, LinkSimple, ShareNetwork } from '@phosphor-icons/react';

export const email = 'me@amansanoj.com';

function CopyAction({ kind }: { kind: 'email' | 'link' }) {
  const [message, setMessage] = useState('');
  const timer = useRef<number>(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const Icon = message === 'Copied' ? Check : kind === 'email' ? Copy : LinkSimple;
  const label = 'Copy ' + kind;
  async function copy() {
    const text = kind === 'email' ? email : location.origin + location.pathname;
    try {
      await navigator.clipboard.writeText(text);
      setMessage('Copied');
    } catch {
      setMessage('Select to copy');
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(''), 4000);
  }
  return <button className={'copy-' + kind} type="button" onClick={copy} aria-label={label}>
    <Icon aria-hidden/><span role="status">{message || label}</span>
  </button>;
}

export const CopyEmail = () => <CopyAction kind="email"/>;

export function ShareLink() {
  const [native, setNative] = useState(false);
  useEffect(() => setNative(typeof navigator.share === 'function'), []);
  return <div className="share-link">
    <CopyAction kind="link"/>
    {native && <button type="button" aria-label="Share" onClick={async () => {
      try { await navigator.share({ title: document.title, url: location.origin + location.pathname }); }
      catch (error) { if ((error as Error).name !== 'AbortError') setNative(false); }
    }}><ShareNetwork aria-hidden/></button>}
  </div>;
}
