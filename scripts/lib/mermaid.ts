import { chromium, type Page } from '@playwright/test';
import { Marked } from 'marked';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';

const script = resolve('node_modules/mermaid/dist/mermaid.min.js');
const cache = new Map<string, string>();
let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
let page: Page | undefined;
let index = 0;

async function render(source: string) {
  if (source.length > 12000 || /%%\{|^\s*---/m.test(source)) {
    throw new Error('Diagram source exceeds the size limit or includes configuration overrides');
  }
  if (!page) {
    browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });
    page = await browser.newPage({ offline: true });
    const font = await readFile('public/assets/fonts/InstrumentSans.woff2', 'base64');
    await page.setContent(`<style>@font-face{font-family:Instrument Sans;src:url(data:font/woff2;base64,${font});font-weight:400 700}</style>`);
    await page.evaluate(() => document.fonts.load('500 16px "Instrument Sans"'));
    await page.addScriptTag({ path: script });
  }
  const key = createHash('sha256').update(source).digest('hex').slice(0, 12);
  let svg = cache.get(key);
  if (!svg) {
    svg = await page.evaluate(async ({ source, key }) => {
      const mermaid = (window as unknown as { mermaid: typeof import('mermaid').default }).mermaid;
      mermaid.initialize({
        startOnLoad: false, securityLevel: 'strict', deterministicIds: true, deterministicIDSeed: key,
        theme: 'base', fontFamily: 'Instrument Sans', themeVariables: { fontSize: '16px' },
        htmlLabels: false, flowchart: { htmlLabels: false, padding: 13, nodeSpacing: 22, rankSpacing: 30, curve: 'monotoneY' },
      });
      const result = await mermaid.render('diagram-' + key, source);
      const root = new DOMParser().parseFromString(result.svg, 'text/html').querySelector('svg');
      if (!root || !root.hasAttribute('viewBox')) throw new Error('Missing SVG bounds');
      // Mermaid drops edge classes in SVG output. Keep the semantic role of
      // support_*@ connectors before removing their generated IDs.
      for (const edge of root.querySelectorAll('.flowchart-link')) {
        if (edge.id.startsWith('diagram-' + key + '-support_')) edge.classList.add('supporting');
      }
      // Keep only inert vector geometry and plain SVG labels. Discard embedded
      // styles, hyperlinks, images, HTML labels, scripts and event attributes.
      const elements = new Set('svg g defs marker path rect circle ellipse polygon polyline line text tspan title desc'.split(' '));
      const attributes = new Set('id class xmlns viewBox transform x y x1 x2 y1 y2 dx dy d width height cx cy r rx ry points refX refY markerWidth markerHeight markerUnits orient text-anchor dominant-baseline alignment-baseline'.split(' '));
      for (const element of [root, ...root.querySelectorAll('*')]) {
        if (element.localName === 'a') { element.replaceWith(...element.childNodes); continue; }
        if (!elements.has(element.localName)) { element.remove(); continue; }
        for (const { name, value } of [...element.attributes]) {
          const localMarker = /^marker-(start|mid|end)$/.test(name) && /^url\(#[\w-]+\)$/.test(value);
          if (!attributes.has(name) && !localMarker) element.removeAttribute(name);
        }
      }
      const [, , width, height] = root.getAttribute('viewBox')!.split(/\s+/).map(Number);
      if (!(width > 0 && height > 0 && width < 10000 && height < 10000)) throw new Error('Invalid SVG bounds');
      root.setAttribute('width', String(Math.ceil(width)));
      root.setAttribute('height', String(Math.ceil(height)));
      root.setAttribute('role', 'img');
      root.setAttribute('aria-label', root.querySelector('title')?.textContent || 'Technical diagram');
      const description = root.querySelector('desc');
      if (description) root.setAttribute('aria-describedby', description.id);
      const referenced = new Set([description?.id]);
      for (const element of root.querySelectorAll('[marker-start], [marker-mid], [marker-end]')) {
        for (const name of ['marker-start', 'marker-mid', 'marker-end']) {
          const id = element.getAttribute(name)?.match(/^url\(#([\w-]+)\)$/)?.[1];
          if (id) referenced.add(id);
        }
      }
      for (const marker of root.querySelectorAll('marker')) {
        if (!referenced.has(marker.id)) marker.remove();
      }
      for (const element of [root, ...root.querySelectorAll('[id]')]) {
        if (!referenced.has(element.id)) element.removeAttribute('id');
      }
      const serializer = new XMLSerializer();
      return serializer.serializeToString(root);
    }, { source, key });
    cache.set(key, svg);
  }
  // Scope shared marker and accessibility IDs per occurrence.
  const scope = ++index;
  const ids = new Map([...svg.matchAll(/\bid="([\w-]+)"/g)].map(([, id]) => [id, `mermaid-${scope}-${id}`]));
  svg = svg.replace(/(\bid="|aria-describedby="|url\(#)([\w-]+)/g, (match, prefix, id) =>
    ids.has(id) ? prefix + ids.get(id) : match);
  return `<figure class="technical-diagram" tabindex="0" aria-label="Technical diagram viewport">${svg}</figure>`;
}

export async function markdownWithDiagrams(markdown: string, file: string) {
  const parser = new Marked();
  const tokens = parser.lexer(markdown);
  const diagrams: { source: string; token: { lang?: string; text: string } }[] = [];
  parser.walkTokens(tokens, token => {
    if (token.type === 'code' && typeof token.text === 'string' && token.lang?.trim() === 'mermaid') diagrams.push({ source: token.text, token: token as { lang?: string; text: string } });
  });
  const rendered = new Map<object, string>();
  for (const { source, token } of diagrams) {
    try { rendered.set(token, await render(source)); }
    catch (error) {
      console.warn(`Could not render Mermaid in ${file}: ${String(error).split('\n')[0]}`);
      token.lang = 'text';
    }
  }
  parser.use({ renderer: { code(token) { return rendered.get(token) ?? false; } } });
  return parser.parser(tokens);
}

export async function closeDiagramRenderer() {
  await browser?.close();
  browser = undefined;
  page = undefined;
}
