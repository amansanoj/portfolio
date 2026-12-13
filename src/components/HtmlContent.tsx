import parse, { attributesToProps, domToReact, Element, type DOMNode, type HTMLReactParserOptions } from 'html-react-parser';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { LinkSimple } from '@phosphor-icons/react';
import { longRead } from '../lib/reading';
import { useReducedMotion } from 'motion/react';
import { ViewableImage } from './ImageViewer';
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
      <span role="status">{message}</span>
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
  useEffect(() => {
    const headings = sections.map(section => document.getElementById(section.id)!);
    let frame = 0;
    function update() {
      frame = 0;
      // Near the end there may be too little space to scroll a heading to the top.
      const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      const line = atEnd ? innerHeight : Math.max(96, innerHeight * .26);
      const active = headings.filter(heading => heading.getBoundingClientRect().top <= line).pop();
      setCurrent(active?.id ?? '');
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    addEventListener('resize', schedule);
    addEventListener('scroll', schedule, { passive: true });
    update();
    return () => {
      observer.disconnect();
      removeEventListener('resize', schedule);
      removeEventListener('scroll', schedule);
      cancelAnimationFrame(frame);
    };
  }, [sections]);
  return <nav aria-label="On this page" className="reading-toc">
    <span>On this page</span>
    <ol>{sections.map(({ id, label }) => <li key={id}>
      <a href={'#' + id} aria-current={id === current ? 'location' : undefined}>{label}</a>
    </li>)}</ol>
  </nav>;
}

export function HtmlContent({ html, variant }: { html: string; variant: 'article' | 'project' | 'opening' }) {
  const sections: Section[] = [];
  const ids = new Set<string>();
  const options: HTMLReactParserOptions = { replace(node) {
    if (!(node instanceof Element)) return;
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
          <ViewableImage {...attributesToProps(child.attribs)} loading="lazy"/>
          {child.attribs.alt && <figcaption>{child.attribs.alt}</figcaption>}
        </figure>;
      }
    }
    if (node.name === 'img') return <ViewableImage {...attributesToProps(node.attribs)} loading="lazy"/>;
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
