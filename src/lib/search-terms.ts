export function searchTerms(query: string) {
  return query.toLowerCase().trim().split(/\s+/).filter(Boolean);
}
