import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

// Refresh only with an explicit checkout. Normal builds use local snapshots.
const revision = '7ff06491431b0e8da0f532eb1435ebb8baaa685e';
const root = process.env.ASSET_STUDIO;
const directory = 'public/assets/studio';
async function initialize() {
  if (!root) return;
  if (execFileSync('git', ['rev-parse','HEAD'], {cwd:root,encoding:'utf8'}).trim() !== revision)
    throw new Error('Check out Asset Studio ' + revision);
  const renderer = await import(resolve(root,'src/render.ts'));
  const file = (name:string) => Bun.file(resolve(root,'node_modules',name));
  await renderer.initialize(async () => ({
    layout: await file('satori/layout.wasm').arrayBuffer(),
    raster: await file('@resvg/resvg-wasm/index_bg.wasm').arrayBuffer(),
    display: await file('@fontsource/instrument-sans/files/instrument-sans-latin-600-normal.woff').arrayBuffer(),
    body: await file('@fontsource/geist-sans/files/geist-sans-latin-500-normal.woff').arrayBuffer(),
    logo: await file('@amansanoj/brand/assets/logo.svg').text(),
  }));
  await mkdir(directory,{recursive:true});
  return renderer;
}

let instance: ReturnType<typeof initialize> | undefined;
export function studio() {
  return instance ??= initialize();
}

export async function publication(path:string,title:string,description:string) {
  const input = {format:'og',title,description,url:'amansanoj.com',scale:1};
  const hash = createHash('sha256').update(JSON.stringify([revision,input])).digest('hex').slice(0,12);
  const name = path.split('/').filter(Boolean).join('-') || 'home';
  const url = '/assets/studio/' + name + '-' + hash + '.png';
  const renderer = await studio();
  if (renderer) {
    const bytes = await renderer.render(input);
    await writeFile('public'+url,bytes);
    await writeFile('dist'+url,bytes);
  }
  if (!await Bun.file('public'+url).exists()) throw new Error('Refresh Asset Studio images for '+path+' (see README)');
  return url;
}
