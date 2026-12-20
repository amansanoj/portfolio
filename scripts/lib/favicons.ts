import { studio } from './studio';
import tokens from '../../public/assets/vendor/brand-tokens.json';
import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';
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
  const sizes = [192,512];
  const variants = ['standard','maskable'];
  const background = tokens.color.hex.dark.base.background;
  const manifest = {
    name: 'Portfolio', short_name: 'Portfolio', start_url: '/', scope: '/', display: 'browser',
    background_color: background, theme_color: background,
    icons: variants.flatMap(variant => sizes.map(size => ({
      src: '/assets/studio/'+variant+'-'+size+'.png', sizes: size+'x'+size,
      type: 'image/png', purpose: variant === 'standard' ? 'any' : variant,
    }))),
  };
  await writeFile('public/site.webmanifest', JSON.stringify(manifest,null,2)+'\n');
  const renderer = await studio();
  const base = 'public/assets/studio/';
  for (const theme of ['light','dark']) {
    const name = theme === 'dark' ? 'favicon-dark' : 'favicon';
    if (renderer) {
      const icon = async (size:number,variant='standard',output='png') =>
        (await renderer.renderAppIcon({title:'Portfolio',theme,variant,size,output})).bytes;
      await writeFile(base+name+'.svg',await icon(1024,'standard','svg'));
      if (theme === 'dark') {
        for (const variant of variants) {
          for (const size of sizes) await writeFile(base+variant+'-'+size+'.png',await icon(size,variant));
        }
        await writeFile(base+'apple-touch-icon.png',await icon(180));
      }
    }
    const svg = await readFile(base+name+'.svg');
    const png = await sharp(svg).resize(128).png().toBuffer();
    await writeFile('public/'+name+'.png',png);
    if (theme === 'dark') await writeFile('public/favicon.ico',ico(png));
    else for (const size of [16,32,48]) await sharp(svg).resize(size).png().toFile('public/favicon-'+size+'.png');
  }
}
