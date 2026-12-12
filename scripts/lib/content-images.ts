import { readdir, mkdir, cp, readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import tokens from '../../public/assets/vendor/brand-tokens.json';
import type { EntryMedia, ResponsiveImage } from '../../src/types';
import { editorialCover } from './editorial-covers';

type Backdrop = 'ink' | 'paper' | 'blue';
interface ArtDirection {
  alt?: string;
  source?: string;
  fit?: 'cover' | 'contain';
  focal?: [number, number];
  background?: Backdrop | 'edge';
  padding?: number;
  alternate?: string;
}

const backgrounds: Record<Backdrop,string> = {
  ink: tokens.color.hex.dark.base.background,
  paper: tokens.color.hex.light.base.background,
  blue: tokens.color.hex.dark.base.primary,
};
const previewWidths = [384, 768, 1200];
const featureWidths = [640, 960, 1440];

async function readDirection(folder: string): Promise<ArtDirection> {
  let art: ArtDirection;
  try { art = JSON.parse(await readFile(path.join(folder,'media.json'),'utf8')); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return {};
    throw error;
  }
  if (!art || typeof art !== 'object' || Array.isArray(art) ||
    (art.fit !== undefined && art.fit !== 'cover' && art.fit !== 'contain') ||
    (art.alt !== undefined && typeof art.alt !== 'string') ||
    (art.background !== undefined && art.background !== 'edge' && !Object.hasOwn(backgrounds, art.background)) ||
    (art.padding !== undefined && (!Number.isFinite(art.padding) || art.padding < 0 || art.padding > .2)) ||
    (art.focal !== undefined && (!Array.isArray(art.focal) || art.focal.length !== 2 || art.focal.some(v => !Number.isFinite(v) || v < 0 || v > 1)))) {
    throw new Error(`${folder}/media.json has invalid art direction`);
  }
  for (const name of [art.source, art.alternate]) {
    if (name !== undefined && (typeof name !== 'string' || !/^[\w-]+\.(?:jpe?g|png|webp)$/i.test(name))) {
      throw new Error(`${folder}/media.json requires a local image filename`);
    }
  }
  return art;
}

async function compose(input: Buffer, width: number, height: number, art: ArtDirection) {
  const background = backgrounds[art.background === 'edge' ? 'blue' : art.background ?? 'blue'];
  const source = sharp(input);
  if (art.fit === 'contain') {
    const padding = Math.round(Math.min(width, height) * (art.padding ?? 0));
    const inset = await source.resize(width-2*padding, height-2*padding, { fit:'inside' }).png().toBuffer();
    if (art.background === 'edge') {
      const inner = await sharp(inset).metadata();
      const left = Math.floor((width - inner.width) / 2);
      const top = Math.floor((height - inner.height) / 2);
      return sharp(inset).extend({ left, top, right:width-inner.width-left, bottom:height-inner.height-top, extendWith:'copy' });
    }
    return sharp({ create: { width, height, channels: 3, background } }).composite([{input: inset, gravity: 'centre'}]);
  }
  if (art.focal) {
    const info = await source.metadata();
    const scale = Math.max(width/info.width, height/info.height);
    const cropWidth = Math.min(info.width, Math.round(width/scale));
    const cropHeight = Math.min(info.height, Math.round(height/scale));
    const left = Math.max(0, Math.min(info.width-cropWidth, Math.round(info.width*art.focal[0]-cropWidth/2)));
    const top = Math.max(0, Math.min(info.height-cropHeight, Math.round(info.height*art.focal[1]-cropHeight/2)));
    source.extract({ left, top, width: cropWidth, height: cropHeight });
  }
  return source.resize(width, height, {fit:'cover'}).flatten({background});
}

async function variants(destination: string, basename: string, widths: number[], ratio: number, input: Buffer, art: ArtDirection): Promise<ResponsiveImage> {
  const sources = await Promise.all(widths.map(async width => {
    const file = `${basename}-${width}.webp`;
    const canvas = await compose(input, width, Math.round(width/ratio), art);
    await canvas.webp({quality:84, effort:4}).toFile(path.join(destination,file));
    return { file, width };
  }));
  return { width: widths[0], height: Math.round(widths[0]/ratio), sources };
}

export async function prepareAssets(folder: string, destination: string) {
  await mkdir(destination, { recursive:true });
  const files = await readdir(folder);
  for (const file of files) {
    if (!file.startsWith('.') && !['README.md','index.html','project.json','media.json'].includes(file)) {
      await cp(path.join(folder,file), path.join(destination,file), {recursive:true});
    }
  }

  const art = await readDirection(folder);
  const cover = ['cover.jpg','cover.png','cover.webp'].find(name => files.includes(name));
  const source = art.source ?? cover;
  // Resolve EXIF orientation before composing focal crops; keep the original bytes for zoom.
  const illustration = editorialCover(path.basename(folder));
  const input = source ? await sharp(path.join(folder,source)).rotate().png().toBuffer() : illustration.buffer;
  const [preview, feature] = await Promise.all([
    variants(destination,'preview',previewWidths,16/10,input,art),
    variants(destination,'feature',featureWidths,16/9,input,art),
  ]);
  const social = await compose(input,1200,630,art);
  await social.jpeg({quality:88}).toFile(path.join(destination,'og.jpg'));
  if (art.alternate) {
    const alternate = await sharp(path.join(folder,art.alternate)).rotate().png().toBuffer();
    await variants(destination,path.parse(art.alternate).name,featureWidths,16/9,alternate,art);
  }

  const media: EntryMedia = {
    alt: art.alt ?? (source ? path.basename(folder).replaceAll('-',' ') : illustration.alt),
    original: cover ?? source, illustrated: !source, preview, feature,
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
