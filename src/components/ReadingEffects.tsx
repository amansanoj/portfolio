import { useEffect, useState, type CSSProperties } from 'react';
import { ProgressiveBlur } from './magicui/progressive-blur';
export function BottomBlur() {
  const [strength,setStrength]=useState(0);
  useEffect(()=>{
    const footer=document.querySelector('footer');if(!footer)return;
    const cover = document.querySelector('.article-frontispiece, .case-hero');
    const edge = document.querySelector<HTMLElement>('.bottom-blur');
    let frame=0;
    const update=()=>{
      frame=0;
      if (edge && cover) {
        const rect = cover.getBoundingClientRect();
        const visible = rect.bottom > innerHeight && rect.top < innerHeight - edge.offsetHeight;
        edge.style.setProperty('--cover-edge', visible ? 'visible' : 'hidden');
        if (visible) {
          edge.style.setProperty('--cover-left', rect.left + 'px');
          edge.style.setProperty('--cover-right', (document.documentElement.clientWidth - rect.right) + 'px');
        }
      }
      const bounds=footer.getBoundingClientRect();
      const fadeDistance=Math.min(300,bounds.height+100);
      // Start clearing just before the footer enters and finish when it is
      // fully visible. Reverse the same curve when scrolling upward.
      const distance=bounds.top-(innerHeight-bounds.height);
      // Browsers round the final scroll offset to a device pixel.
      const linear=distance<=1?0:Math.max(0,Math.min(1,distance/fadeDistance));
      const smooth=linear*linear*(3-2*linear);
      setStrength(document.documentElement.scrollHeight>innerHeight+80?smooth:0);
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    update();
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    const resize=new ResizeObserver(schedule);resize.observe(document.body);
    return()=>{cancelAnimationFrame(frame);resize.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);};
  },[]);
  return <div aria-hidden="true" style={{'--edge-blur-strength':strength} as CSSProperties}><ProgressiveBlur className={`bottom-blur${strength>0?' is-visible':''}`} height="clamp(40px, 6vw, 56px)" blurLevels={[.5,1,1.5,2,3,4,6,8]}/></div>;
}
