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
  // All initial DOM images, including offscreen carousel slides and
  // article illustrations, take precedence over cross-page preloading.
  const pageImages = Array.from(document.images);
  for (const image of pageImages) image.loading = 'eager';
  const loaded = new Set<string>();
  await Promise.all(pageImages.map(async image => {
    try {
      await image.decode();
      if (image.naturalWidth && image.currentSrc) loaded.add(image.currentSrc);
    } catch { /* A broken image must not prevent the rest of the site warming. */ }
  }));

  try {
    const { default: manifest } = await import('../generated/image-preload.json');
    const key = 'portfolio:image-warmup';
    try {
      if (sessionStorage.getItem(key) === manifest.version) {
        root.dataset.imageWarmup = 'ready';
        return;
      }
    } catch { /* Optional storage, including private browsing. */ }
    root.dataset.imageWarmup = 'site';
    const pending = manifest.urls.map(path => new URL(path, location.origin).href)
      .filter(url => !loaded.has(url));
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
