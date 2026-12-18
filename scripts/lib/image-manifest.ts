import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Full-resolution originals and embedded media load on demand.
export async function writeImageManifest() {
  const files: string[] = [];
  async function walk(directory: string) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) await walk(path);
      else if (entry.isFile() && /^preview-\d+\.webp$/.test(entry.name)) files.push(path);
    }
  }
  await walk('public/projects');
  await walk('public/blog');
  files.sort();
  const hash = createHash('sha256');
  const urls: string[] = [];
  for (const file of files) {
    const url = '/' + file.slice('public/'.length).split('/').map(encodeURIComponent).join('/');
    urls.push(url);
    hash.update(url).update(await readFile(file));
  }
  await writeFile('src/generated/image-preload.json', JSON.stringify({ version: hash.digest('hex'), urls }));
}
