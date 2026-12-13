export function collectionReturn(section: 'projects' | 'blog') {
  const base = `/${section}/`;
  try {
    const from = new URL(document.referrer);
    if (from.origin !== location.origin) return base;
    if (from.pathname === base) return base + from.search;
    if (from.pathname.startsWith(base)) {
      const saved = sessionStorage.getItem(base + 'return');
      if (saved?.startsWith(base + '?')) return saved;
    }
  } catch { /* Direct navigation and restricted storage use the collection root. */ }
  return base;
}

export function saveCollectionPosition(event: MouseEvent) {
  const link = event.target instanceof Element ? event.target.closest('a') : null;
  if (!link || link.origin !== location.origin || !link.pathname.startsWith(location.pathname) ||
      link.pathname === location.pathname) return;
  try {
    const key = location.pathname;
    sessionStorage.setItem(key + 'position', JSON.stringify({ search: location.search, y: scrollY }));
  } catch { /* Storage is optional. */ }
}

export function restoreCollectionPosition() {
  try {
    const from = new URL(document.referrer);
    if (from.origin !== location.origin || from.pathname === location.pathname ||
        !from.pathname.startsWith(location.pathname)) return;
    const saved = JSON.parse(sessionStorage.getItem(location.pathname + 'position') ?? 'null');
    if (saved?.search === location.search && Number.isFinite(saved.y)) {
      // Let hydration apply the URL filters and fonts settle before restoring layout coordinates.
      void document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(() => {
        if (location.search === saved.search) window.scrollTo({ top: saved.y, behavior: 'instant' });
      })));
    }
  } catch { /* Keep the browser's scroll position. */ }
}
