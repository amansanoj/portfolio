import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { refreshPersonalActivity, type ActivitySnapshot } from './lib/personal-activity';

export async function updateActivity() {
  const path = '.cache/personal-activity.json';
  let previous: ActivitySnapshot | null = null;
  try { previous = JSON.parse(await readFile(path, 'utf8')); } catch { /* Cold build. */ }
  const snapshot = await refreshPersonalActivity(previous);
  await mkdir('.cache', { recursive: true });
  await mkdir('src/generated', { recursive: true });
  await writeFile(path, JSON.stringify(snapshot));
  await writeFile('src/generated/activity.json', JSON.stringify(snapshot && {
    ...snapshot.item, verifiedAt: snapshot.verifiedAt, cached: snapshot.cached ?? false,
    commitCount: snapshot.commitCount,
  }));
}

if (import.meta.main) await updateActivity();
