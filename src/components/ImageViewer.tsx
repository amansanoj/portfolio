import { showModal } from '../lib/modal';
import { createContext, useContext, useRef, useState, useEffect, type ImgHTMLAttributes, type ReactNode, lazy, Suspense } from 'react';
import { createPortal } from 'react-dom';

type ViewerImage = { src: string; alt: string };

function PlainImage({ src, alt }: ViewerImage) {
  return <img src={src} alt={alt}/>;
}

// Magnification is optional. Keep the original visible even if its chunk fails.
const DialogLens = lazy(() => import('./DialogLens').then(
  module => ({ default: module.DialogLens }),
  () => ({ default: PlainImage }),
));

function ViewerContent({ image }: { image: ViewerImage }) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  useEffect(() => {
    if (status !== 'loading') return;
    const timer = window.setTimeout(() => setStatus('failed'), 30000);
    return () => window.clearTimeout(timer);
  }, [status]);

  // Both the initial image and the enhanced lens can finish first.
  return <div className="viewer-viewport" aria-busy={status === 'loading'}
    onLoadCapture={() => setStatus('ready')} onErrorCapture={() => setStatus('failed')}>
    {status === 'failed'
      ? <div className="viewer-status">
          <span role="alert">Couldn’t load this image.</span>
          <button type="button" onClick={event => {
            event.currentTarget.closest('dialog')?.querySelector<HTMLButtonElement>('.viewer-close')?.focus();
            setStatus('loading');
          }}>Retry</button>
        </div>
      : <>
          {status === 'loading' && <div className="viewer-status" role="status">Loading image…</div>}
          <Suspense fallback={<PlainImage {...image}/>}>
            <DialogLens {...image}/>
          </Suspense>
        </>}
  </div>;
}

const Context = createContext<(src:string,alt:string,opener:HTMLElement)=>void>(()=>{});
export function useImageViewer(){return useContext(Context);}
export function ImageViewerProvider({children}:{children:ReactNode}) {
  const [image,setImage]=useState<ViewerImage|null>(null);
  const dialog=useRef<HTMLDialogElement>(null),opener=useRef<HTMLElement|null>(null);
  useEffect(()=>{if(image && dialog.current) showModal(dialog.current);},[image]);
  const open=(src:string,alt:string,button:HTMLElement)=>{opener.current=button;setImage({src,alt});};
  const close=()=>{setImage(null);opener.current?.focus({preventScroll:true});};
  return <Context.Provider value={open}>{children}{image&&createPortal(<dialog ref={dialog} className="image-viewer" aria-label="Image viewer" onClose={close} onClick={event=>{if(event.target===event.currentTarget){const r=event.currentTarget.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.current?.close();}}}>
    <div className="viewer-toolbar"><button className="viewer-close" type="button" autoFocus onPointerUp={event=>{if(event.pointerType==='touch'){event.preventDefault();dialog.current?.close();}}} onClick={()=>dialog.current?.close()}>Close</button></div>
    <ViewerContent image={image}/>
    <p className="viewer-caption">{image.alt}</p>
  </dialog>,document.body)}</Context.Provider>;
}
export function ViewableImage({thumbnail=false,fullSrc,...props}:ImgHTMLAttributes<HTMLImageElement>&{thumbnail?:boolean;fullSrc?:string}) {
  const open=useContext(Context); const isCover=props.className?.split(' ').includes('post-cover');
  if(thumbnail)return <button className="image-view-trigger post-cover-link" type="button" aria-haspopup="dialog" aria-label={`Enlarge image: ${props.alt||'Image'}`} onClick={event=>open(fullSrc||String(props.src||''),props.alt||'',event.currentTarget)}><img {...props}/></button>;
  return <span className="image-entrance"><button className={`image-view-trigger${isCover?' is-cover':''}`} type="button" aria-haspopup="dialog" aria-label={`Enlarge image: ${props.alt||'Image'}`} onClick={e=>open(fullSrc||String(props.src||''),props.alt||'',e.currentTarget)}><img {...props}/></button></span>;
}
