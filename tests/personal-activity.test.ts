import { expect, test } from 'bun:test';
import { refreshPersonalActivity } from '../scripts/lib/personal-activity';

const repo = 'other/public-fork';
const own = 'amansanoj/portfolio';
const sha = 'a'.repeat(40);
const old = 'b'.repeat(40);
const date = '2026-01-06T10:00:00.000Z';
const newer = '2026-01-07T10:00:00.000Z';
const commit = (sha: string, date: string, id = 72658023) => ({
  sha, author: { login: 'amansanoj', id }, parents: [{}, {}],
  commit: { committer: { date }, message: 'chore(deps): update dependencies\nDescription' },
});
const publicRepo = (full_name: string) => ({ full_name, private: false, fork: true, archived: true });
function mock(overrides: (url: URL, auth: boolean) => Response | undefined) {
  return (async (input: string, options: RequestInit) => {
    const url = new URL(input);
    return overrides(url, new Headers(options.headers).has('Authorization')) ?? Response.json([]);
  }) as typeof fetch;
}

test('ranks branch history above stale search and verifies exact public SHA once', async () => {
  let verified = 0;
  const request = mock((url, auth) => {
    if (url.pathname === '/search/commits') {
      expect(url.searchParams.get('q')).toBe('author:amansanoj is:public');
      return Response.json({ items: [{ ...commit(old, date), repository: publicRepo(own) }] });
    }
    if (url.pathname === '/graphql') return Response.json({ data: { user: { contributionsCollection: {
      commitContributionsByRepository: [{ repository: { nameWithOwner: repo, isPrivate: false } }],
    } } } });
    if (url.pathname === '/repos/' + repo + '/branches') return Response.json([{ name: 'work', commit: { sha } }]);
    if (url.searchParams.get('sha') === 'work') return Response.json([commit(sha, newer), commit(sha, newer)]);
    if (url.searchParams.get('sha') === sha) {
      expect(auth).toBe(false);
      verified++;
      return Response.json([commit(sha, newer)]);
    }
  });
  const result = await refreshPersonalActivity(null, request, 'test-token');
  expect(verified).toBe(1);
  expect(result?.item.repo).toBe(repo);
  expect(result?.item.message).toBe('chore(deps): update dependencies');
});

test('expired credential falls back to public events and includes the portfolio', async () => {
  const request = mock((url, auth) => {
    if (auth) return new Response(null, { status: 401 });
    if (url.pathname.endsWith('/events/public')) return Response.json([
      { type: 'PushEvent', public: true, repo: { name: own }, payload: { head: sha } },
    ]);
    if (url.pathname === '/repos/' + own + '/commits') return Response.json([commit(sha, newer)]);
  });
  expect((await refreshPersonalActivity(null, request, 'expired'))?.item.repo).toBe(own);
});

test('cache-only discovery requires renewed visibility and immutable authorship', async () => {
  const cache = { verifiedAt: Date.now(), item: { repo, sha, date: newer, message: '', url: '' } };
  const checks = [new Response(null, { status: 404 }), new Response(null, { status: 429 }),
    new Response(null, { status: 503 }), Response.json([commit(sha, newer, 2)])];
  for (const failure of checks) {
    expect(await refreshPersonalActivity(cache, mock(url =>
      url.pathname.endsWith('/commits') ? failure : undefined), '')).toBeNull();
  }
  expect((await refreshPersonalActivity(cache, mock(url =>
    url.searchParams.get('sha') === sha ? Response.json([commit(sha, newer)]) : undefined), ''))?.cached).toBe(true);
});

test('private search results and push events never become candidates', async () => {
  const request = mock(url => {
    if (url.pathname === '/search/commits') return Response.json({ items: [
      { ...commit(sha, newer), repository: { ...publicRepo(repo), private: true } },
    ] });
    if (url.pathname.endsWith('/events/public')) return Response.json([
      { type: 'PushEvent', public: false, repo: { name: repo }, payload: { head: sha } },
    ]);
    expect(url.pathname.startsWith('/repos/')).toBe(false);
  });
  expect(await refreshPersonalActivity(null, request, '')).toBeNull();
});
