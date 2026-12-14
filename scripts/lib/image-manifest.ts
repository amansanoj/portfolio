import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Include every published project/blog image, including originals and all
// responsive candidates. OG-only artwork and the unused thumbnail alias
// are not rendered by the UI and need not consume the visitor's bandwidth.
export async function writeImageManifest() {
  const files: string[] = [];
  async function walk(directory: string) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) await walk(path);
      else if (entry.isFile() && /\.(?:png|jpe?g|webp|gif|avif|svg|apng)$/i.test(entry.name)
        && !['og.jpg','thumbnail.webp'].includes(entry.name)) files.push(path);
    }
  }
  await walk('public/projects');
  await walk('public/blog');
  // Warm small previews before larger feature candidates and originals.
  const rank = (path: string) => /\/preview-\d+\.webp$/.test(path) ? 0 : /-\d+\.webp$/.test(path) ? 1 : 2;
  files.sort((a,b) => rank(a)-rank(b) || a.localeCompare(b));
  const hash = createHash('sha256');
  const urls: string[] = [];
  for (const file of files) {
    const url = '/' + file.slice('public/'.length).split('/').map(encodeURIComponent).join('/');
    urls.push(url);
    hash.update(url).update(await readFile(file));
  }
  await writeFile('src/generated/image-preload.json', JSON.stringify({ version: hash.digest('hex'), urls }));
}
