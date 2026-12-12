import parse, { attributesToProps, domToReact, Element, type DOMNode, type HTMLReactParserOptions } from 'html-react-parser';
import { useEffect, useRef, useState, type ReactNode } from 'react';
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
      <span>{language === 'text' ? 'Plain text' : language || 'Code'}</span>
      {ready && <button type="button" aria-label="Copy code" onClick={copy}>Copy</button>}
      <span role="status">{message}</span>
    </div>
    <pre ref={code} tabIndex={0} aria-label="Code example">{children}</pre>
  </div>;
}

export function HtmlContent({ html, blog = false, highlight = blog }: { html: string; blog?: boolean; highlight?: boolean }) {
  const options: HTMLReactParserOptions = { replace(node) {
    if (!(node instanceof Element)) return;
    if (highlight && node.name === 'strong') return <Emphasis>{domToReact(node.children as DOMNode[], options)}</Emphasis>;
    if (!blog) return;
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
  return <>{parse(html, options)}</>;
}
