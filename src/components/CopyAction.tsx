import { useEffect, useRef, useState } from 'react';
import { Check, Copy, LinkSimple, ShareNetwork } from '@phosphor-icons/react';

export const email = 'me@amansanoj.com';

function CopyAction({ kind, compact = false }: { kind: 'email' | 'link'; compact?: boolean }) {
  const [message, setMessage] = useState('');
  const [manual, setManual] = useState('');
  const timer = useRef<number>(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const Icon = message === 'Copied' ? Check : kind === 'email' ? Copy : LinkSimple;
  const label = 'Copy ' + kind;
  async function copy() {
    const text = kind === 'email' ? email : location.origin + location.pathname;
    clearTimeout(timer.current);
    setManual('');
    try {
      await navigator.clipboard.writeText(text);
      setMessage('Copied');
    } catch {
      setManual(text);
      setMessage('Copy manually');
      return;
    }
    timer.current = window.setTimeout(() => setMessage(''), 3000);
  }
  return <><button className={'copy-' + kind} type="button" onClick={copy} aria-label={label}>
    <Icon aria-hidden/><span role="status" data-copied={message === 'Copied'}>{message || (compact ? 'Copy' : label)}</span>
  </button>
    {manual && <input className="manual-copy" readOnly value={manual} aria-label={kind + ' to copy manually'}
      ref={field => { if (field) { field.focus(); field.select(); } }}
      onClick={event => event.currentTarget.select()}
      onKeyDown={event => {
        if (event.key === 'Escape') {
          (event.currentTarget.previousElementSibling as HTMLElement).focus();
          setManual('');
          setMessage('');
        }
      }}/>}
  </>;
}

export const CopyEmail = ({ compact = false }: { compact?: boolean }) => <CopyAction kind="email" compact={compact}/>;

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
