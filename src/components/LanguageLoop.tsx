import { Pause, Play } from '@phosphor-icons/react';
import { useEffect, useState, type ComponentType } from 'react';
import { items, url } from '../generated/technologies.json';
import OriginalLogoLoop from './reactbits/LogoLoop';
const LogoLoop=OriginalLogoLoop as ComponentType<any>;

// The artwork inside Simple Icons' square canvas varies in height. Trim only
// empty rows, leaving extra room for fine strokes on wide wordmarks.
const bounds: Record<string, [number, number]> = {
  macos: [9, 6], ios: [6, 12], android: [5, 14],
  arduino: [6, 12], go: [7.5, 9], tailwindcss: [4.8, 14.4],
  mdx: [7.1, 9.8], markdown: [4.6, 14.8], cloudflare: [6.5, 11],
};

const logos = items.map(({ title, slug }) => {
  const [top, rows] = bounds[slug] ?? [0, 24];
  const height = rows <= 12 ? .62
    : rows < 18 || ['typescript', 'javascript'].includes(slug) ? .88 : 1;
  const size = { width: `${24 * height / rows}em`, height: `${height}em` };
  return {
    title,
    node: <svg viewBox={`0 ${top} 24 ${rows}`} style={size} fill="currentColor" role="img" aria-label={title}>
      <title>{title}</title>
      <use href={url + '#' + slug}/>
    </svg>,
    hoverColor: 'var(--interaction)',
  };
});

export function LanguageLoop() {
  const [reduce, setReduce] = useState(true);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduce(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return <div className="landing-languages">
    {reduce
      ? <ul className="language-static" aria-label="Languages and tools" tabIndex={0}>
          {logos.map(logo => <li key={logo.title}>{logo.node}<span className="logoloop__label" aria-hidden="true">{logo.title}</span></li>)}
        </ul>
      : <>
          <LogoLoop logos={logos} speed={paused ? 0 : 22} direction="left" logoHeight={22}
            gap={36} hoverSpeed={0} labels="inline" draggable fadeOut fadeOutWidth={.065} magnify={0}
            intro={false} ariaLabel="Languages and tools" />
          <button type="button" onClick={() => setPaused(value => !value)}
            aria-label={paused ? 'Resume technology strip' : 'Pause technology strip'}>
            {paused ? <Play weight="fill" aria-hidden="true" /> : <Pause weight="fill" aria-hidden="true" />}
          </button>
        </>}
  </div>;
}
