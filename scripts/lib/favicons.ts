import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

type Theme = 'light' | 'dark';
type Colors = { primary: string; background: string };

// Pango markup uses hex colors. Read the sRGB equivalents from the synced
// brand rather than maintaining an independent palette for small icons.
function hex(rgb: string) {
  const channels = rgb.match(/^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/);
  if (!channels) throw new Error('Invalid favicon brand color: ' + rgb);
  return '#' + channels.slice(1).map(c => Number(c).toString(16).padStart(2,'0')).join('');
}

async function initials(colors: Colors, size: number, opaque = false) {
  const mark = await sharp({
    text: {
      text: '<span foreground="' + hex(colors.primary) + '">AS</span>',
      font: 'Geist Bold 72',
      fontfile: resolve('public/assets/fonts/Geist.ttf'),
      rgba: true,
      dpi: 288,
    },
  }).png().toBuffer();
  const trimmed = await sharp(mark).trim().png().toBuffer();
  const inset = Math.round(size * (opaque ? .16 : .055));
  const glyph = await sharp(trimmed).resize(size - 2 * inset, size - 2 * inset, { fit: 'inside' }).png().toBuffer();
  // Resampling may perturb RGB through alpha premultiplication. Preserve
  // the rendered coverage mask, then assign the exact brand ink.
  const { data, info } = await sharp({ create: {
    width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 },
  }}).composite([{ input: glyph, gravity: 'centre' }]).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const ink = colors.primary.match(/\d+/g)!.map(Number);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = ink[0]; data[i+1] = ink[1]; data[i+2] = ink[2];
  }
  const canvas = sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } });
  return opaque ? canvas.flatten({ background: hex(colors.background) }).png().toBuffer() : canvas.png().toBuffer();
}

// ICO supports an embedded PNG. This is a real ICO container, not a
// PNG renamed with an ICO extension.
function ico(png: Buffer) {
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header[6] = header[7] = 128;
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(header.length, 18);
  return Buffer.concat([header, png]);
}

export async function prepareFavicons() {
  const brand = JSON.parse(await readFile('public/assets/vendor/brand-tokens.json','utf8')) as {
    color: { rgb: Record<Theme, { base: Colors }> };
  };
  const light = brand.color.rgb.light.base;
  const dark = brand.color.rgb.dark.base;
  const [day,night,touch] = await Promise.all([
    initials(light,128),
    initials(dark,128),
    initials(light,180,true),
  ]);
  await Promise.all([
    writeFile('public/favicon.png',day),
    writeFile('public/favicon-dark.png',night),
    writeFile('public/favicon.ico',ico(day)),
    writeFile('public/apple-touch-icon.png',touch),
  ]);
}
