import { useState } from 'react';

const frames = { plant: '4 7 30 34', keys: '76 17 29 25' };

export function Workbench({ detail }: { detail: keyof typeof frames }) {
  return <svg className="workbench" viewBox={frames[detail]} fill="currentColor" aria-hidden="true" shapeRendering="crispEdges">
    <path d="M0 40h112v1H0zM14 40v-4h-2v-9h-2v-3h17v3h-2v9h-2v4z"/>
    <path fill="var(--secondary)" d="M18 24v-6h-5v-2h-3v-3H8V9h6v2h3v3h2v5h2v-4h3v-2h6v4h-2v2h-3v2h-5v3z"/>
    <path d="M74 21h6v-2h8v2h2v8h-2v-7h-7v1h-7zM77 31h2v-3h21v3h2v9H77z"/>
    <path fill="var(--background)" d="M80 31h3v4h-3zM85 31h3v4h-3zM90 31h3v4h-3z"/>
    <path fill="var(--secondary)" d="M95 31h4v4h-4z"/>
  </svg>;
}

// Both the nozzle and the chip travel on the same carriage. The two
// endpoints are also the complete static states for reduced motion.
export function AssemblyBench() {
  const [placed, setPlaced] = useState(false);
  return <button className="assembly" type="button" aria-pressed={placed}
    aria-label="Place chip on circuit board" title={placed ? 'Return chip to feeder' : 'Place chip on circuit board'}
    onClick={() => setPlaced(!placed)}>
    <svg viewBox="0 0 136 48" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
      {/* Scope, recessed display, channel controls and probe cable */}
      <path d="M0 45h136v1H0zM4 43V19h2v-2h28v2h2v24h-4v2h-5v-2H12v2H7v-2z"/>
      <path fill="var(--background)" d="M7 20h20v16H7zM29 21h4v4h-4zM29 28h4v4h-4zM8 39h3v1H8zM13 39h3v1h-3z"/>
      <path opacity=".35" d="M8 28h18v1H8zM16 21h1v14h-1z"/>
      <path className="trace" d="M8 29h4v-6h5v9h4v-5h5v2h-4v5h-6v-9h-3v6H8z"/>
      <path className="machine-gold" d="M29 37h4v3h-4zM20 39h5v1h-5z"/>
      <path d="M35 35h5v5h5v2h-7v-5h-3z"/>
      {/* Braced rail, drive motor and two-stage stack light */}
      <path d="M44 41V7h4V5h68v2h5v33h-6V16H50v25zM41 9h4v7h-4zM121 9h6v6h-6zM117 7V1h3v6z"/>
      <path fill="var(--background)" d="M51 8h63v2H51zM51 12h63v1H51zM46 18h1v17h-1zM117 18h2v17h-2z"/>
      <path className="machine-gold" d="M116 1h5v3h-5zM45 9h3v3h-3z"/>
      <path d="M42 38h82v6h-3v1h-6v-1H51v1h-6v-1h-3zM53 33h23v5H53zM84 36h26v2H84zM86 33h4v3h-4zM104 32h4v4h-4z"/>
      <path fill="var(--background)" d="M46 40h60v1H46zM110 40h2v2h-2zM114 40h2v2h-2zM118 40h2v2h-2z"/>
      <path className="machine-gold" d="M54 34h3v3h-3zM59 34h3v3h-3zM64 34h3v3h-3zM69 34h3v3h-3zM85 36h24v2H85z"/>
      <g className="carriage">
        <path d="M54 16V5h2V2h14v3h2v11h-2v3H56v-3z"/>
        <path className="machine-gold" d="M56 6h14v9H56z"/>
        <path fill="var(--secondary-foreground)" d="M58 8h2v5h-2zM62 8h2v5h-2zM66 8h2v5h-2z"/>
        <g className="nozzle">
          <path d="M59 15h8v8h-2v4h-4v-4h-2z"/>
          <path className="machine-gold" d="M60 20h6v2h-6z"/>
          <path d="M57 27h12v5H57z"/>
          <path fill="var(--primary-foreground)" d="M58 28h2v2h-2zM58 31h1v1h-1zM61 31h1v1h-1zM64 31h1v1h-1zM67 31h1v1h-1z"/>
        </g>
      </g>
      <path className="signal" d="M125 2h2v2h-2zM125 6h2v2h-2zM130 4h3v2h-3z"/>
    </svg>
  </button>;
}
