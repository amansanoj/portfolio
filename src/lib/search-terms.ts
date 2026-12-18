export function searchTerms(query: string) {
  return query.toLowerCase().trim().split(/\s+/).filter(Boolean);
}

// Only the text between tags is indexed. Decode references once in an inert
// document, keeping literal angle brackets out of the parser input.
export function searchableText(html: string) {
  const text = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  if (!text.includes('&') || typeof DOMParser === 'undefined') return text;
  return new DOMParser().parseFromString(text.replaceAll('<', '&lt;'), 'text/html').body.textContent ?? '';
}
