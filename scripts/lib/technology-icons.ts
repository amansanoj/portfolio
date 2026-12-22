import { writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import * as icons from 'simple-icons';

// Curated from authored file history and related tooling. Keep ecosystems together.
// Only the selected paths ship, once per page load, even when the loop repeats.
const groups = [
  'swift xcode macos ios',
  'dart flutter androidstudio android openjdk apachegroovy gradle',
  'cplusplus c arduino espressif platformio',
  'python go gnubash docker git github githubactions',
  'typescript javascript react nextdotjs astro svelte vite nodedotjs bun pnpm',
  'html5 css tailwindcss mdx markdown svg webassembly',
  'postgresql supabase firebase cloudflare vercel',
  'json yaml xml toml eslint prettier jest vitest',
];

const labels: Record<string, string> = {
  openjdk: 'Java (OpenJDK)', postgresql: 'SQL (PostgreSQL)', gnubash: 'Shell (Bash)',
  arduino: 'Arduino (C++)', docker: 'Dockerfile', apachegroovy: 'Groovy',
};

export async function prepareTechnologyIcons() {
  const selected = groups.join(' ').split(' ').map(slug => {
    const key = 'si' + slug[0].toUpperCase() + slug.slice(1);
    const icon = icons[key as keyof typeof icons];
    if (!icon || icon.slug !== slug) throw new Error('Unknown Simple Icon ' + slug);
    return icon;
  });
  const paths = selected.map(icon => `<path id="${icon.slug}" d="${icon.path}"/>`).join('');
  const sprite = `<svg xmlns="http://www.w3.org/2000/svg"><defs>${paths}</defs></svg>`;
  const hash = createHash('sha256').update(sprite).digest('hex').slice(0, 12);
  const url = '/assets/technologies.svg?v=' + hash;
  const items = selected.map(({ slug, title }) => ({ slug, title: labels[slug] ?? title }));
  await writeFile('public/assets/technologies.svg', sprite);
  await writeFile('src/generated/technologies.json', JSON.stringify({ url, items }));
}
