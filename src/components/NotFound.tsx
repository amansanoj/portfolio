import { pages } from '../lib/pages';
import {ArrowLeft} from '@phosphor-icons/react';
import {lazy,Suspense,useEffect,useState} from 'react';
const FuzzyText=lazy(()=>import('./reactbits/FuzzyText'));

export function NotFound(){
 const [animate,setAnimate]=useState(false);
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const update=()=>setAnimate(!media.matches&&!document.hidden);update();media.addEventListener('change',update);document.addEventListener('visibilitychange',update);
  return()=>{media.removeEventListener('change',update);document.removeEventListener('visibilitychange',update);};
 },[]);
 return <section className="journal-page not-found">
  <div className="fuzzy-error" aria-hidden="true">
   <span className="fuzzy-fallback">404</span>
   {animate&&<Suspense fallback={null}><FuzzyText fontSize="clamp(100px, 22vw, 220px)" fontWeight={600} baseIntensity={0} hoverIntensity={.22} fuzzRange={16} fps={24} intro={false} colorSplit={0} className="fuzzy-canvas">404</FuzzyText></Suspense>}
  </div>
  <div className="not-found-copy"><h1>{pages['/404.html'].title}</h1>
  <p>I can’t find this page. Here’s a way back.</p>
  <div className="links"><a className="primary-action" href="/"><ArrowLeft aria-hidden="true"/> Home</a><a href="/projects/">Projects</a><a href="/blog/">Blog</a><a href="/sitemap/">Sitemap</a></div>
  </div>
 </section>;
}
