import { Pause, Play } from '@phosphor-icons/react';
import {useEffect,useState,type ComponentType} from 'react';
import {siTypescript,siJavascript,siCss,siPython,siCplusplus,siSwift,siHtml5,siAstro,siSvelte,siGo,siC,siGnubash,siMdx,siDocker} from 'simple-icons';
import OriginalLogoLoop from './reactbits/LogoLoop';
const LogoLoop=OriginalLogoLoop as ComponentType<any>;
const languages=[['TypeScript',siTypescript],['JavaScript',siJavascript],['CSS',siCss],['Python',siPython],['C++',siCplusplus],['Swift',siSwift],['HTML',siHtml5],['Astro',siAstro],['Svelte',siSvelte],['Go',siGo],['C',siC],['Shell',siGnubash],['MDX',siMdx],['Dockerfile',siDocker]] as const;
// These wide marks have vertical whitespace inside Simple Icons' square canvas.
// Crop to their actual artwork bounds, then size by height without stretching.
const wideBounds:Record<string,[number,number,number,number]>={go:[0,7.5166,24.0001,8.9664],mdx:[0,7.12,24,9.758],docker:[0,3.389,24,17.2221]};
const logos=languages.map(([title,icon])=>{
 const bounds = wideBounds[icon.slug] ?? [0, 0, 24, 24];
 // Match the visual weight of wide wordmarks to the neighboring square icons.
 const ratio = bounds[2] / bounds[3];
 const height = ratio > 2 ? .62 : ratio > 1.25 ? .86 : ['typescript', 'javascript'].includes(icon.slug) ? .88 : 1;
 return {title,node:<svg viewBox={bounds.join(' ')} style={{width: `${ratio * height}em`, height: `${height}em`}} fill="currentColor" role="img" aria-label={title}><title>{title}</title><path d={icon.path}/></svg>,hoverColor:'var(--interaction)'};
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
      ? <ul className="language-static" aria-label="Languages" tabIndex={0}>
          {logos.map(logo => <li key={logo.title}>{logo.node}</li>)}
        </ul>
      : <>
          <LogoLoop logos={logos} speed={paused ? 0 : 14} direction="left" logoHeight={22}
            gap={36} hoverSpeed={0} labels="hover" draggable fadeOut fadeOutWidth={.065} magnify={0}
            intro={false} ariaLabel="Languages" />
          <button type="button" onClick={() => setPaused(value => !value)}
            aria-label={paused ? 'Resume technology strip' : 'Pause technology strip'}>
            {paused ? <Play weight="fill" aria-hidden="true" /> : <Pause weight="fill" aria-hidden="true" />}
          </button>
        </>}
  </div>;
}
