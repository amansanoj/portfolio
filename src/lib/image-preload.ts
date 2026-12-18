// Retain successful preloads in the current document and rely on the
// browser's normal HTTP image cache across full-document navigations.
const retained = new Map<string, HTMLImageElement>();
let started = false;

function preload(url: string): Promise<boolean> {
  return new Promise(resolve => {
    const image = new Image();
    image.fetchPriority = 'low';
    image.decoding = 'async';
    image.onload = () => {
      image.onload = image.onerror = null;
      retained.set(url, image);
      resolve(true);
    };
    image.onerror = () => {
      image.onload = image.onerror = null;
      resolve(false);
    };
    image.src = url;
  });
}

export async function warmImages() {
  if (started) return;
  started = true;
  const root = document.documentElement;
  root.dataset.imageWarmup = 'page';
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  }).connection;
  if (connection?.saveData || ['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? '')) {
    root.dataset.imageWarmup = 'skipped';
    return;
  }
  // Leave below-fold media under native lazy loading.
  const pageImages = Array.from(document.images).filter(image => image.loading !== 'lazy');
  const loaded = new Set<string>();
  await Promise.all(pageImages.map(async image => {
    try {
      await image.decode();
      if (image.naturalWidth && image.currentSrc) loaded.add(image.currentSrc);
    } catch { /* A broken image must not prevent the rest of the site warming. */ }
  }));

  try {
    const { default: manifest } = await import('../generated/image-preload.json');
    const target = Math.min(768, Math.round(innerWidth * devicePixelRatio));
    const key = 'portfolio:image-warmup:' + (target <= 384 ? 'small' : 'medium');
    try {
      if (sessionStorage.getItem(key) === manifest.version) {
        root.dataset.imageWarmup = 'ready';
        return;
      }
    } catch { /* Optional storage, including private browsing. */ }
    root.dataset.imageWarmup = 'site';
    // Select the smallest adequate candidate, falling back to the largest available.
    const previews = new Map<string, { width: number; url: string }>();
    for (const path of manifest.urls) {
      const url = new URL(path, location.origin).href;
      const directory = new URL('.', url).href;
      const width = Number(path.match(/preview-(\d+)/)?.[1]);
      const current = previews.get(directory)?.width;
      if (!current || (current < target ? width > current : width >= target && width < current)) {
        previews.set(directory, { width, url });
      }
    }
    const pending = [...previews.values()].map(item => item.url).filter(url => !loaded.has(url));
    let cursor = 0;
    let success = true;
    // Bounded low-priority requests leave room for the visitor's next action.
    await Promise.all(Array.from({ length: Math.min(3,pending.length) }, async () => {
      while (cursor < pending.length) {
        const url = pending[cursor++];
        if (!await preload(url)) success = false;
      }
    }));
    if (success) {
      try { sessionStorage.setItem(key, manifest.version); } catch {}
    }
    root.dataset.imageWarmup = success ? 'ready' : 'partial';
  } catch {
    root.dataset.imageWarmup = 'partial';
  }
}
