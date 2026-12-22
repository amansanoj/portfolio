import { useEffect, useRef, useState } from 'react';
import { SunIcon, MoonIcon } from '@phosphor-icons/react';
import { useThemeTransition } from './magicui/animated-theme-toggler';

const preferences = ['system', 'light', 'dark'] as const;
type Preference = typeof preferences[number];

export function ThemeControl() {
  const [dark, setDark] = useState(false);
  const [preference, setPreference] = useState<Preference>('system');
  const [expanded, setExpanded] = useState(false);
  const current = useRef<Preference>('system');
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const { toggle, transitioning } = useThemeTransition();

  function apply(next: Preference) {
    const root = document.documentElement;
    const resolved = next === 'dark' || (next === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    current.current = next;
    root.dataset.themePreference = next;
    root.dataset.theme = resolved ? 'dark' : 'light';
    root.classList.toggle('dark', resolved);
    setPreference(next);
    setDark(resolved);
  }

  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const initial = document.documentElement.dataset.themePreference as Preference;
    apply(preferences.includes(initial) ? initial : 'system');
    const onChange = () => { if (current.current === 'system') apply('system'); };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  function choose(next: Preference) {
    panel.current?.hidePopover();
    trigger.current?.focus({ preventScroll: true });
    if (current.current === next) return;
    const nextDark = next === 'dark' || (next === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    toggle(() => {
      try { localStorage.setItem('theme', next); } catch {}
      apply(next);
    }, nextDark !== dark);
  }

  const label = `Theme: ${dark ? 'dark' : 'light'} (${preference})`;
  return <>
    <button className="theme-toggle icon-control" id="theme" ref={trigger} type="button"
      popoverTarget="theme-preferences" aria-controls="theme-preferences" aria-expanded={expanded}
      aria-busy={transitioning || undefined} aria-label={label} title="Theme preference">
      <span className="theme-icon theme-light"><SunIcon aria-hidden /></span>
      <span className="theme-icon theme-dark"><MoonIcon aria-hidden /></span>
    </button>
    <div id="theme-preferences" className="theme-preferences" popover="auto" ref={panel}
      role="group" aria-label="Theme preference" onToggle={event => setExpanded(event.newState === 'open')}
      style={expanded ? { insetBlockStart: trigger.current?.getBoundingClientRect().bottom,
        insetInlineEnd: trigger.current ? window.innerWidth - trigger.current.getBoundingClientRect().right : undefined } : undefined}>
      {preferences.map(value => <button key={value} type="button" aria-pressed={preference === value}
        onClick={() => choose(value)}>{value[0].toUpperCase() + value.slice(1)}</button>)}
    </div>
  </>;
}
