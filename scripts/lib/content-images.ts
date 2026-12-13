import { readdir, mkdir, cp, readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { coverWidth, coverHeight } from '../../src/lib/cover-format';
import tokens from '../../public/assets/vendor/brand-tokens.json';
import type { EntryMedia, ResponsiveImage } from '../../src/types';

interface MediaMetadata {
  alt?: string;
  source?: string;
  alternate?: string;
}

const previewWidths = [384, 768, 1200];
const featureWidths = [640, 960, 1440];

async function readMedia(folder: string): Promise<MediaMetadata> {
  let art: MediaMetadata;
  try { art = JSON.parse(await readFile(path.join(folder,'media.json'),'utf8')); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return {};
    throw error;
  }
  if (!art || typeof art !== 'object' || Array.isArray(art) ||
    (art.alt !== undefined && typeof art.alt !== 'string')) {
    throw new Error(`${folder}/media.json has invalid media metadata`);
  }
  for (const name of [art.source, art.alternate]) {
    if (name !== undefined && (typeof name !== 'string' || !/^[\w-]+\.(?:jpe?g|png|webp)$/i.test(name))) {
      throw new Error(`${folder}/media.json requires a local image filename`);
    }
  }
  return art;
}

async function variants(destination: string, basename: string, targets: number[], input: Buffer): Promise<ResponsiveImage> {
  const { width, height } = await sharp(input).metadata();
  // A landscape source fills by width and a portrait source fills by height.
  const limit = Math.max(coverWidth, Math.floor(Math.max(width / coverWidth, height / coverHeight)) * coverWidth);
  const widths = [...new Set(targets.map(target => Math.min(target, limit)))];
  const sources = await Promise.all(widths.map(async width => {
    const file = `${basename}-${width}.webp`;
    await sharp(input).resize(width, width * coverHeight / coverWidth, {
      fit: 'contain', withoutEnlargement: true, background: 'transparent',
    })
      .webp({quality:84, effort:4}).toFile(path.join(destination,file));
    return { file, width };
  }));
  return { width: widths[0], height: widths[0] * coverHeight / coverWidth, sources };
}

export async function prepareAssets(folder: string, destination: string) {
  await mkdir(destination, { recursive:true });
  const files = await readdir(folder);
  for (const file of files) {
    if (!file.startsWith('.') && !['README.md','index.html','project.json','post.json','media.json'].includes(file)) {
      await cp(path.join(folder,file), path.join(destination,file), {recursive:true});
    }
  }

  const art = await readMedia(folder);
  const cover = ['cover.png','cover.jpg','cover.webp'].find(name => files.includes(name));
  const source = cover ?? art.source;
  if (!source) return { cover, dimensions:null, media:null };
  const input = await sharp(path.join(folder,source)).rotate().toColourspace('srgb').png().toBuffer();
  const [preview, feature] = await Promise.all([
    variants(destination,'preview',previewWidths,input),
    variants(destination,'feature',featureWidths,input),
  ]);
  // Only JPEG delivery needs an opaque matte for unmatched edges and alpha.
  const background = tokens.color.hex.dark.base.background;
  await sharp(input).flatten({background}).resize(1200,630,{fit:'contain',background})
    .jpeg({quality:88}).toFile(path.join(destination,'og.jpg'));
  if (art.alternate) {
    const alternate = await sharp(path.join(folder,art.alternate)).rotate().toColourspace('srgb').png().toBuffer();
    await variants(destination,path.parse(art.alternate).name,featureWidths,alternate);
  }

  const media: EntryMedia = {
    alt: art.alt ?? path.basename(folder).replaceAll('-',' '),
    original: source, preview, feature,
  };
  let dimensions = null;
  if (cover) {
    const info = await sharp(path.join(folder,cover)).metadata();
    dimensions = { ...info.autoOrient, thumbnailWidth:preview.width, thumbnailHeight:preview.height };
    // The original deck and older generated links use this stable filename.
    await cp(path.join(destination, preview.sources[0].file),path.join(destination,'thumbnail.webp'));
  }
  return {cover, dimensions, media};
}
