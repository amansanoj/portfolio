// A tiny terminal, four-key pad and a sprout from the school farm.
const frames = { desk: '0 0 112 42', plant: '4 7 30 34', keys: '76 17 29 25' };

export function Workbench({ detail = 'desk' }: { detail?: keyof typeof frames }) {
  return <svg className="workbench" viewBox={frames[detail]} fill="currentColor" aria-hidden="true" shapeRendering="crispEdges">
    <path d="M0 40h112v1H0zM14 40v-4h-2v-9h-2v-3h17v3h-2v9h-2v4z"/>
    <path fill="var(--secondary)" d="M18 24v-6h-5v-2h-3v-3H8V9h6v2h3v3h2v5h2v-4h3v-2h6v4h-2v2h-3v2h-5v3z"/>
    <path d="M36 32V4h2V2h34v2h2v28h-2v2H60v4h6v2H44v-2h6v-4H38v-2z"/>
    <path fill="var(--background)" d="M39 5h32v22H39z"/>
    <path fill="var(--secondary)" d="M65 29h5v2h-5z"/>
    <path className="pixels" d="M48 12h2v-2h4v2h2v-2h4v2h2v5h-2v2h-2v2h-2v2h-2v-2h-2v-2h-2v-2h-2z"/>
    <path className="envelope" fillRule="evenodd" d="M46 10h18v12H46zM49 12l6 5 6-5zM48 14v6h14v-6l-7 5z"/>
    <path d="M74 21h6v-2h8v2h2v8h-2v-7h-7v1h-7zM77 31h2v-3h21v3h2v9H77z"/>
    <path fill="var(--background)" d="M80 31h3v4h-3zM85 31h3v4h-3zM90 31h3v4h-3z"/>
    <path fill="var(--secondary)" d="M95 31h4v4h-4z"/>
  </svg>;
}
