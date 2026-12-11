import { ArrowDown, ArrowUpRight } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

const parts = [
  { name: 'breadboard', start: 0, end: .21, x: 0, y: 7, angle: -2 },
  { name: 'esp32', start: .13, end: .37, x: -5, y: -21, angle: -12 },
  { name: 'oled', start: .21, end: .44, x: 8, y: -23, angle: 13 },
  { name: 'jumpers', start: .40, end: .53, x: -12, y: 4, angle: -4 },
  { name: 'jumper-data', start: .45, end: .59, x: 0, y: 11, angle: 2 },
  { name: 'jumpers-display', start: .51, end: .66, x: 10, y: 4, angle: 5 },
  { name: 'usb', start: .66, end: .79, x: -22, y: 0, angle: 0 },
];

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const colors = ['#9efff4', '#ff9865', '#a5aaff'];
const partsPath = '/assets/images/neonos';

function partStyle(part: typeof parts[number], progress: number): CSSProperties {
  const travel = (1 - clamp((progress - part.start) / (part.end - part.start))) ** 2;
  return {
    transform: `translate(${part.x * travel}%, ${part.y * travel}%) rotate(${part.angle * travel}deg)`,
    filter: `drop-shadow(0 ${5 + travel * 13}px ${4 + travel * 10}px rgb(0 0 0 / ${.2 + travel * .16}))`,
  };
}

export function NeonWorkbench() {
  const exhibit = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'static' | 'scroll' | 'steps'>('static');
  const [progress, setProgress] = useState(1);
  const [power, setPower] = useState(true);
  const [brightness, setBrightness] = useState(100);
  const [color, setColor] = useState(colors[0]);
  const [signal, setSignal] = useState(0);
  const [playing, setPlaying] = useState(false);
  const powerControl = useRef<HTMLButtonElement>(null);
  const manualFrame = useRef(0);

  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = matchMedia('(min-width: 900px) and (min-height: 680px) and (pointer: fine)');
    let frame = 0;
    const update = () => {
      if (!exhibit.current || !stage.current || reduce.matches || !desktop.matches) return;
      const bounds = exhibit.current.getBoundingClientRect();
      setProgress(clamp((24 - bounds.top) / Math.max(1, bounds.height - stage.current.offsetHeight)));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const sync = () => {
      cancelAnimationFrame(manualFrame.current);
      const next = reduce.matches ? 'static' : desktop.matches ? 'scroll' : 'steps';
      setMode(next);
      setPlaying(false);
      if (next === 'scroll') schedule();
      else setProgress(next === 'static' ? 1 : 0);
    };
    sync();
    reduce.addEventListener('change', sync);
    desktop.addEventListener('change', sync);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(manualFrame.current);
      reduce.removeEventListener('change', sync);
      desktop.removeEventListener('change', sync);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  function moveTo(target: number, immediate = false) {
    cancelAnimationFrame(manualFrame.current);
    if (mode === 'scroll' && exhibit.current && stage.current) {
      const top = window.scrollY + exhibit.current.getBoundingClientRect().top - 24;
      const range = exhibit.current.offsetHeight - stage.current.offsetHeight;
      window.scrollTo({ top: top + range * target + (target === 1 ? 2 : 0), behavior: 'instant' });
      setProgress(target);
      return;
    }
    if (target < progress || mode === 'static' || immediate) {
      setPlaying(false);
      setProgress(target);
      return;
    }
    setPlaying(true);
    const start = performance.now();
    const duration = target === 1 ? 1550 : 1100;
    const animate = (now: number) => {
      const elapsed = clamp((now - start) / duration);
      setProgress(progress + (target - progress) * elapsed);
      if (elapsed < 1) manualFrame.current = requestAnimationFrame(animate);
      else setPlaying(false);
    };
    manualFrame.current = requestAnimationFrame(animate);
  }

  const ready = progress >= .98;
  const pluggedIn = progress >= .79;
  const booting = progress >= .84;
  const intensity = ready && power ? brightness / 100 : 0;
  const lighting = { '--light': color, '--intensity': intensity } as CSSProperties;
  const rgb = [1, 3, 5].map(index => parseInt(color.slice(index, index + 2), 16)).join(',');
  const stageLabel = ready ? 'System online' : booting ? 'Booting NeonOS' : pluggedIn ? 'USB connected' : progress >= .66 ? 'Ready for power' : progress >= .4 ? 'Connecting jumpers' : 'Board assembly';

  return <section className="neon-exhibit" ref={exhibit} data-mode={mode} aria-labelledby="neon-heading">
    <div className="neon-stage" ref={stage}>
      <header className="neon-stage-header">
        <div><h2 id="neon-heading">NeonOS</h2><p>An ESP32 bridge from Apple Home to a Bluetooth light.</p></div>
        <div className="neon-stage-links">
          <a href="/projects/neon-os/">Project details <ArrowUpRight aria-hidden="true"/></a>
          {mode === 'scroll' && <span className="neon-scroll-cue" data-visible={!ready}>Scroll to assemble <ArrowDown aria-hidden="true"/></span>}
        </div>
      </header>
      <div className="neon-bench" style={lighting} role="img" aria-label="Exploded view of the NeonOS breadboard, ESP32, OLED display, jumper wires, and USB cable">
        <div className="neon-hardware" aria-hidden="true">
          {parts.map(part => <img className="neon-part" key={part.name} src={`${partsPath}/${part.name}.webp`} width="1448" height="760" alt="" draggable={false} style={partStyle(part, progress)} data-seated={pluggedIn}/>)}
          <img className="neon-part neon-assembled" data-visible={pluggedIn} src={`${partsPath}/assembled.webp`} width="1448" height="760" alt="" draggable={false}/>
          <div className="neon-screen-layer" style={{ transform: partStyle(parts[2], progress).transform }}>
            <div className="neon-oled" data-lit={booting}>
              {ready ? <><strong>NeonOS</strong><span>Power <b>{power ? 'On' : 'Off'}</b></span><span>Brightness <b>{brightness}%</b></span><span>Color <b>{rgb}</b></span></>
                : booting ? <strong className="neon-boot-wordmark">NeonOS</strong> : null}
            </div>
          </div>
          {pluggedIn && <div className="neon-led" data-lit="true"/>}
        </div>
      </div>
      <div className="neon-console">
        <div className="neon-status">
          <span className="neon-status-dot" data-online={ready} aria-hidden="true"/>
          <span>{stageLabel}</span>
          <progress aria-label="Assembly progress" max="1" value={progress}/>
        </div>
        <div className="neon-actions">
          {mode === 'steps' && !ready && <button type="button" disabled={playing} onClick={() => moveTo(progress < .66 ? .66 : 1)}>{progress < .66 ? 'Assemble' : 'Power on'}</button>}
          {mode !== 'static' && <button type="button" onClick={() => {
            moveTo(ready ? 0 : 1, true);
            if (!ready) requestAnimationFrame(() => powerControl.current?.focus({ preventScroll: true }));
          }}>{ready ? 'Replay assembly' : 'Skip to demo'}</button>}
        </div>
        <fieldset className="neon-demo" disabled={!ready}>
          <legend>Light control simulation</legend>
          <div className="neon-demo-controls">
            <button type="button" ref={powerControl} aria-label="Light power" aria-pressed={power} onClick={() => { setPower(!power); setSignal(current => current + 1); }}>{power ? 'On' : 'Off'}</button>
            <label>Brightness <input type="range" min="0" max="100" value={brightness} onChange={event => { setBrightness(Number(event.target.value)); setSignal(current => current + 1); }}/></label>
            <div className="neon-colors" role="group" aria-label="Light color">
              {colors.map((value, index) => <button type="button" key={value} aria-label={['Mint', 'Amber', 'Periwinkle'][index]} aria-pressed={color === value} style={{ background: value }} onClick={() => { setColor(value); setSignal(current => current + 1); }}/>)}
            </div>
          </div>
          <div className="neon-signal" aria-label="Wi-Fi to ESP32 to Bluetooth light">
            <span>Wi-Fi</span><i key={signal} data-active={signal > 0}/><span>ESP32</span><i key={-signal || 'idle'} data-active={signal > 0}/><span>BLE</span>
            <output aria-label="Simulated light" style={lighting}/>
          </div>
          <span className="neon-readout" role="status">{ready ? `OLED · ${power ? 'On' : 'Off'} · ${brightness}% · RGB ${rgb}` : ''}</span>
        </fieldset>
      </div>
    </div>
  </section>;
}
