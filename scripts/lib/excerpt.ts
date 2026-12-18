import { htmlToDOM } from 'html-react-parser';

// Parse the text once before truncation. React and the metadata renderer
// each escape the resulting plain string for their own output context.
export function excerpt(content: string) {
  const paragraph = content.match(/<p>([\s\S]*?)<\/p>/)?.[1] ?? '';
  const text = htmlToDOM(paragraph.replace(/<[^>]*>/g, ''))
    .map(node => node.type === 'text' ? node.data : '').join('').replace(/\s+/g, ' ').trim();
  return text.length > 220 ? text.slice(0, 217).replace(/\s+\S*$/, '') + '...' : text;
}
