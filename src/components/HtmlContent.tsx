import parse, { attributesToProps, domToReact, Element, type DOMNode, type HTMLReactParserOptions } from 'html-react-parser';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { LinkSimple } from '@phosphor-icons/react';
import { longRead } from '../lib/reading';
import { useReducedMotion } from 'motion/react';
import { useImageViewer, ViewableImage } from './ImageViewer';
import { Highlighter } from './magicui/highlighter';
import './journal-pages.css';

function Emphasis({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    document.fonts.ready.then(() => { if (alive) setReady(true); });
    return () => { alive = false; };
  }, []);

  return ready
    ? <Highlighter color="var(--highlight-color)" iterations={1} animationDuration={500} isView={!reduce} animate={!reduce} multiline><strong>{children}</strong></Highlighter>
    : <strong>{children}</strong>;
}

function CodeBlock({ children, language }: { children: ReactNode; language?: string }) {
  const code = useRef<HTMLPreElement>(null);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState('');
  const timer = useRef<number>(0);

  useEffect(() => {
    setReady(true);
    return () => window.clearTimeout(timer.current);
  }, []);

  async function copy() {
    const element = code.current;
    if (!element) return;
    try {
      await navigator.clipboard.writeText(element.textContent || '');
      setMessage('Copied');
    } catch {
      const range = document.createRange();
      range.selectNodeContents(element);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      setMessage('Code selected. Use your copy command.');
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(''), 3000);
  }

  return <div className="journal-code">
    <div className="journal-code-tools">
      <span>{language === 'text' ? 'Plain text' : language === 'bash' ? 'Bash' : language || 'Code'}</span>
      {ready && <button type="button" aria-label="Copy code" onClick={copy}>Copy</button>}
      <span role="status" data-copied={message === 'Copied'}>{message}</span>
    </div>
    <pre ref={code} tabIndex={0} aria-label="Code example">{children}</pre>
  </div>;
}

type Section = { id: string; label: string };

function headingText(node: Element): string {
  return node.children.map(child => child.type === 'text' ? child.data
    : child instanceof Element ? headingText(child) : '').join('');
}

function TableOfContents({ sections }: { sections: Section[] }) {
  const [current, setCurrent] = useState('');
  const disclosure = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const rail = matchMedia('(min-width: 1050px)');
    const setLayout = () => { disclosure.current!.open = rail.matches; };
    setLayout();
    rail.addEventListener('change', setLayout);
    const headings = sections.map(section => document.getElementById(section.id)!);
    let frame = 0;
    function update() {
      frame = 0;
      // Match the browser's anchor alignment, allowing for fractional scroll offsets.
      const root = document.documentElement;
      const line = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + 2;
      let active: HTMLElement | undefined;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > line) break;
        active = heading;
      }
      // Several short sections may share the same final scroll position.
      // Honour a clamped anchor there, otherwise finish on the last section.
      if (scrollY + innerHeight >= root.scrollHeight - 2) {
        const target = headings.find(heading => heading.matches(':target'));
        active = target && target.getBoundingClientRect().top >= line - 4 ? target : headings.at(-1);
      }
      setCurrent(active?.id ?? '');
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    const events = ['resize', 'scroll', 'pageshow', 'hashchange'];
    events.forEach(event => addEventListener(event, schedule, { passive: true }));
    update();
    return () => {
      rail.removeEventListener('change', setLayout);
      observer.disconnect();
      events.forEach(event => removeEventListener(event, schedule));
      cancelAnimationFrame(frame);
    };
  }, [sections]);
  return <nav aria-label="On this page" className="reading-toc">
    <details ref={disclosure}>
      <summary>On this page</summary>
      <ol>{sections.map(({ id, label }) => <li key={id}>
        <a href={'#' + id} aria-current={id === current ? 'location' : undefined}>{label}</a>
      </li>)}</ol>
    </details>
  </nav>;
}

function TechnicalDiagram({ children }: { children: ReactNode }) {
  const figure = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  const open = useImageViewer();
  useEffect(() => setReady(true), []);
  function enlarge(opener: HTMLElement) {
    const source = figure.current?.querySelector('svg');
    if (!source) return;
    const copy = source.cloneNode(true) as SVGSVGElement;
    const original = [source, ...source.querySelectorAll('*')];
    const elements = [copy, ...copy.querySelectorAll('*')];
    // An image document cannot inherit the article's currently active theme.
    // Copy only the presentation properties required by the vector geometry.
    for (const [index, node] of elements.entries()) {
      const style = getComputedStyle(original[index]);
      for (const property of ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'rx', 'ry', 'text-anchor', 'font-size', 'font-weight', 'white-space']) {
        const value = style.getPropertyValue(property);
        if (value) (node as SVGElement).style.setProperty(property, value);
      }
      (node as SVGElement).style.fontFamily = 'sans-serif';
    }
    const [x, y, width, height] = source.getAttribute('viewBox')!.split(/\s+/);
    const backdrop = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    for (const [attribute, value] of Object.entries({ x, y, width, height })) backdrop.setAttribute(attribute, value);
    backdrop.setAttribute('fill', getComputedStyle(document.body).backgroundColor);
    copy.prepend(backdrop);
    copy.setAttribute('width', String(Math.ceil(Number(width) * 2)));
    copy.setAttribute('height', String(Math.ceil(Number(height) * 2)));
    const url = 'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(copy));
    open(url, source.getAttribute('aria-label') || 'Technical diagram', opener);
  }
  return <figure className="technical-diagram" ref={figure} tabIndex={0} aria-label="Technical diagram viewport">
    {children}
    {ready && <button type="button" className="diagram-enlarge" onClick={event => enlarge(event.currentTarget)}>
      Enlarge diagram
    </button>}
  </figure>;
}

export function HtmlContent({ html, variant }: { html: string; variant: 'article' | 'project' | 'opening' }) {
  const sections: Section[] = [];
  const ids = new Set<string>();
  const options: HTMLReactParserOptions = { replace(node) {
    if (!(node instanceof Element)) return;
    if (node.name === 'figure' && node.attribs.class === 'technical-diagram') {
      return <TechnicalDiagram>{domToReact(node.children as DOMNode[], options)}</TechnicalDiagram>;
    }
    if (node.name === 'table') {
      return <div className="journal-table" tabIndex={0} role="region" aria-label="Article table">
        <table {...attributesToProps(node.attribs)}>{domToReact(node.children as DOMNode[], options)}</table>
      </div>;
    }
    if (node.name === 'strong') return <Emphasis>{domToReact(node.children as DOMNode[], options)}</Emphasis>;
    if (node.name === 'h2' || node.name === 'h3') {
      const Heading = node.name;
      const label = headingText(node).trim();
      const slug = label.toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
      const base = node.attribs.id || 'section-' + (slug || 'heading');
      let id = base;
      for (let n = 2; ids.has(id); n++) id = base + '-' + n;
      ids.add(id);
      if (Heading === 'h2') sections.push({ id, label });
      return <Heading id={id} aria-label={label} tabIndex={-1}>
        {domToReact(node.children as DOMNode[], options)}
        <a className="heading-anchor" aria-label={'Link to ' + label} href={'#' + id}><LinkSimple aria-hidden/></a>
      </Heading>;
    }
    if (node.name === 'p' && node.children.length === 1) {
      const child = node.children[0];
      if (child instanceof Element && child.name === 'img') {
        return <figure className="journal-figure">
          <ViewableImage {...attributesToProps(child.attribs)} loading="eager" decoding="async"/>
          {child.attribs.alt && <figcaption>{child.attribs.alt}</figcaption>}
        </figure>;
      }
    }
    if (node.name === 'img') return <ViewableImage {...attributesToProps(node.attribs)} loading="eager" decoding="async"/>;
    if (node.name === 'pre') {
      const code = node.children.find(child => child instanceof Element && child.name === 'code');
      const language = code instanceof Element ? code.attribs.class?.match(/\blanguage-([^\s]+)/)?.[1] : undefined;
      return <CodeBlock language={language}>{domToReact(node.children as DOMNode[], options)}</CodeBlock>;
    }
  } };
  const content = parse(html, options);
  if (variant === 'opening') return <>{content}</>;
  const body = <div className={variant === 'article' ? 'post-body' : 'post-body project-body'}>{content}</div>;
  if (variant !== 'article' || sections.length < 3 || !longRead(html)) return body;
  return <div className="reading-layout"><TableOfContents sections={sections}/>{body}</div>;
}
