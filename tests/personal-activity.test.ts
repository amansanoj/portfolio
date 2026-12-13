import { test, expect } from 'bun:test';
import { refreshPersonalActivity } from '../scripts/lib/personal-activity';

const now = Date.parse('2026-01-10T00:00:00Z');
const hit = {
  repository: { private: false, full_name: 'team/widget' },
  sha: 'a'.repeat(40), parents: [{}],
  author: { login: 'amansanoj', type: 'User', id: 72658023 },
  commit: { committer: { date: '2026-01-06T14:00:00+04:00' }, message: 'Improve contrast\n\nBody' },
};
const previous = {
  item: { repo: 'team/widget', sha: hit.sha, url: 'https://github.com/team/widget/commit/' + hit.sha,
    date: '2026-01-06T10:00:00.000Z', message: 'Improve contrast' },
  verifiedAt: now - 1000,
};
function responses(...results: Response[]) {
  const calls: { url: string; headers: Headers }[] = [];
  const request = (async (url: string, options: RequestInit) => {
    calls.push({ url, headers: new Headers(options.headers) });
    const response = results.shift();
    if (!response) throw new Error('Offline');
    return response;
  }) as typeof fetch;
  return { request, calls };
}
const search = (...items: unknown[]) => Response.json({ items });
const status = (status: number) => new Response(null, { status });

test('personal activity uses commit time across owners and verifies public access without credentials', async () => {
  const older = { ...hit, repository: { private: false, full_name: 'amansanoj/widget' },
    commit: { ...hit.commit, committer: {date: '2026-01-06T09:59:59Z'} } };
  const { request, calls } = responses(search(older, hit), Response.json([hit]));
  expect(await refreshPersonalActivity(null, request, 'test-token', now)).toEqual({ ...previous, verifiedAt: now });
  expect(calls).toHaveLength(2);
  expect(new URL(calls[0].url).searchParams.get('q')).toContain('author:amansanoj is:public');
  expect(calls[0].headers.get('Authorization')).toBe('Bearer test-token');
  expect(calls[1].url).toBe(`https://api.github.com/repos/team/widget/commits?sha=${hit.sha}&per_page=1`);
  expect(calls[1].headers.has('Authorization')).toBe(false);
});

test('excludes private, unrelated, unverified, bot, merge, maintenance and portfolio hits', async () => {
  const { request, calls } = responses(search(
    { ...hit, repository: { ...hit.repository, private: true } },
    { ...hit, repository: { ...hit.repository, visibility: 'internal' } },
    { ...hit, repository: { full_name: 'amansanoj/Portfolio', private: false } },
    { ...hit, author: { ...hit.author, id: 123 } }, { ...hit, author: null },
    { ...hit, author: { ...hit.author, type: 'Bot' } }, { ...hit, committer: { type: 'Bot' } },
    { ...hit, parents: [{}, {}] },
    ...['Merge pull request #1', 'chore(deps): bump foo', 'Regenerate files', 'Bump xx from 1 to 2']
      .map(message => ({ ...hit, commit: { ...hit.commit, message } })),
  ));
  expect(await refreshPersonalActivity(previous, request, '', now)).toBeNull();
  expect(calls).toHaveLength(1);
});

test('drops revoked or mismatched cached data even when search fails', async () => {
  for (const response of [status(403), status(404), status(451), Response.json([{ ...hit, author: null }]),
    Response.json([{ ...hit, sha: 'b'.repeat(40) }])]) {
    const { request } = responses(status(503), response);
    expect(await refreshPersonalActivity(previous, request, '', now)).toBeNull();
  }
  expect(await refreshPersonalActivity(previous, responses(search()).request, '', now)).toBeNull();
});

test('can skip a newly private repository and verify a different public commit', async () => {
  const other = { ...hit, repository: { private: false, full_name: 'another/project' }, sha: 'c'.repeat(40) };
  const { request } = responses(search(hit, other), status(404), Response.json([other]));
  expect((await refreshPersonalActivity(previous, request, '', now))?.item.repo).toBe('another/project');
});

test('offline and rate-limited builds retain only recent snapshots and never renew their age', async () => {
  const offline = responses().request;
  expect(await refreshPersonalActivity(null, offline, '', now)).toBeNull();
  expect(await refreshPersonalActivity(previous, offline, '', now)).toEqual(previous);
  expect(await refreshPersonalActivity(previous, offline, '', now + 8 * 86400000)).toBeNull();
  const limited = responses(status(429), status(503));
  expect(await refreshPersonalActivity(previous, limited.request, '', now)).toEqual(previous);
});
