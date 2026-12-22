import { showModal } from '../lib/modal';
import { MagnifyingGlass, X } from '@phosphor-icons/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { searchTerms } from '../lib/search-terms';
import './search.css';

type Engine = typeof import('../lib/site-search');

function highlight(text: string, terms: string[]) {
  const lower = text.toLowerCase();
  const matches = terms.filter(term => lower.includes(term));
  if (!matches.length) return text;
  const escaped = matches.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return text.split(new RegExp('(' + escaped.join('|') + ')', 'gi'))
    .map((part, i) => i % 2 ? <mark key={i}>{part}</mark> : part);
}

function SearchShortcut() {
  const [apple, setApple] = useState(false);
  useEffect(() => setApple(/Mac|iPhone|iPad/.test(navigator.platform)), []);
  return <kbd aria-hidden>{apple ? '⌘ K' : 'Ctrl K'}</kbd>;
}

// Both entry points open the same dialog and restore focus to their own opener.
export function FooterSearch() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return <button type="button" className="footer-search" hidden={!ready} aria-haspopup="dialog"
    onClick={event => document.dispatchEvent(new CustomEvent('portfolio:open-search', { detail: event.currentTarget }))}>
    <MagnifyingGlass size={18} aria-hidden/><span>Search the website</span><SearchShortcut/>
  </button>;
}

export function GlobalSearch() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [engine, setEngine] = useState<Engine | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const results = useMemo(() => engine?.search(query) ?? [], [engine, query]);

  const terms = useMemo(() => [...new Set(searchTerms(query))].sort((a, b) => b.length - a.length), [query]);

  useEffect(() => {
    if (!visible || engine) return;
    let active = true;
    const timer = window.setTimeout(() => {
      if (active) setFailed(true);
    }, 15000);
    void import('../lib/site-search').then(module => {
      if (!active) return;
      setEngine(module);
      setFailed(false);
    }, () => {
      if (active) setFailed(true);
    }).finally(() => window.clearTimeout(timer));
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [visible, engine]);

  function open(from: HTMLElement | null) {
    if (document.querySelector('dialog[open]')) return;
    opener.current = from;
    // Keep focus inside the initiating gesture for the iOS software keyboard.
    flushSync(() => setVisible(true));
    if (dialog.current) showModal(dialog.current);
    input.current?.focus();
    setFailed(false);
  }

  useEffect(() => {
    setMounted(true);
    function shortcut(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey ||
          event.key.toLowerCase() !== 'k' || event.isComposing) return;
      event.preventDefault();
      if (event.repeat) return;
      if (dialog.current?.open) dialog.current.close();
      else open(document.activeElement instanceof HTMLElement && document.activeElement !== document.body
        ? document.activeElement : trigger.current);
    }
    function fromFooter(event: Event) {
      const from = (event as CustomEvent<HTMLElement>).detail;
      open(from);
    }
    document.addEventListener('keydown', shortcut);
    document.addEventListener('portfolio:open-search', fromFooter);
    return () => {
      document.removeEventListener('keydown', shortcut);
      document.removeEventListener('portfolio:open-search', fromFooter);
    };
  }, []);

  return <>
    <button type="button" ref={trigger} className="global-trigger icon-control" aria-label="Search site, Ctrl K, ⌘ K"
      style={mounted ? undefined : { visibility: 'hidden' }} aria-haspopup="dialog"
      title="Search site (Ctrl or ⌘ + K)" aria-keyshortcuts="Control+k Meta+k"
      onClick={() => open(trigger.current)}>
      <MagnifyingGlass size={20} aria-hidden/><SearchShortcut/>
    </button>
    {visible && createPortal(<dialog className="site-search" ref={dialog} aria-label="Search site"
      onClose={() => {
        setVisible(false);
        setQuery('');
        setIndex(0);
        opener.current?.focus({ preventScroll: true });
      }}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="site-search-field">
        <MagnifyingGlass size={21} aria-hidden/>
        <input type="text" role="combobox" ref={input} aria-label="Search site" aria-expanded="true"
          aria-controls="site-results" aria-activedescendant={results[index] ? 'site-hit-' + index : undefined}
          aria-autocomplete="list" autoComplete="off" autoCapitalize="none" spellCheck={false}
          placeholder="Search projects, posts and pages…" value={query}
          onChange={event => {
            setQuery(event.currentTarget.value);
            setIndex(0);
            document.getElementById('site-results')?.scrollTo(0, 0);
          }}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing || !results.length) return;
            if (event.key === 'Enter') document.getElementById('site-hit-' + index)?.click();
            if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
            event.preventDefault();
            const next = (index + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
            setIndex(next);
            document.getElementById('site-hit-' + next)?.scrollIntoView({ block: 'nearest' });
          }}/>
        <button type="button" className="icon-control" aria-label="Close search" onClick={() => dialog.current?.close()}><X size={18}/></button>
      </div>
      <div role="status">{failed ? 'Search couldn’t load. Reload the page to try again.'
        : !engine ? 'Loading search…' : !results.length ? 'No matches. Try “Mac” for hardware or “GardenX” for the school farm.'
        : !query.trim() ? 'Go to' : results.length + (results.length === 1 ? ' result' : ' results')}</div>
      <div role="listbox" id="site-results" aria-label="Search results">
        {results.map((item, i) => <a role="option" key={item.href} id={'site-hit-' + i} tabIndex={-1}
          aria-selected={i === index} href={item.href} onClick={() => dialog.current?.close()}
          onPointerMove={event => { if (event.pointerType === 'mouse') setIndex(i); }}>
          <span className="search-title">{highlight(item.title, terms)}
            <span className="search-summary">{highlight(item.description, terms)}</span>
          </span>
          <small>{item.kind}</small>
        </a>)}
      </div>
    </dialog>, document.body)}
  </>;
}
