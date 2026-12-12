import { useEffect } from 'react';
import { useMotionValue } from 'motion/react';
import { ScrollProgress } from './magicui/scroll-progress';

export function ReadingProgress() {
  const progress=useMotionValue(0);
  useEffect(()=>{
    const body=document.querySelector('.post-body');if(!body)return;
    let frame=0;
    const update=()=>{frame=0;const r=body.getBoundingClientRect();const end=Math.max(0,scrollY+r.bottom-innerHeight);const start=Math.min(Math.max(0,scrollY+r.top-24),end);progress.set(end<=start?(scrollY>=end?1:0):Math.max(0,Math.min(1,(scrollY-start)/(end-start))));};
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    update();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);const resize=new ResizeObserver(schedule);resize.observe(document.body);
    return()=>{cancelAnimationFrame(frame);resize.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);};
  },[progress]);
  return <ScrollProgress className="reading-progress" aria-hidden="true" progress={progress}/>;
}
