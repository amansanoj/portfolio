import { expect, test } from 'bun:test';
import { refreshPersonalActivity } from '../scripts/lib/personal-activity';

const repo = 'other/public-fork';
const own = 'amansanoj/portfolio';
const sha = 'a'.repeat(40);
const old = 'b'.repeat(40);
const date = '2026-01-06T10:00:00.000Z';
const newer = '2026-01-07T10:00:00.000Z';
const now = Date.parse('2026-01-07T11:00:00.000Z');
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
      expect(url.searchParams.get('q')).toBe('author:amansanoj is:public committer-date:>=2026-01-06T11:00:00.000Z');
      return Response.json({ items: [{ ...commit(old, date), repository: publicRepo(own) }] });
    }
    if (url.pathname === '/graphql') return Response.json({ data: { user: { contributionsCollection: {
      commitContributionsByRepository: [{ repository: { nameWithOwner: repo, isPrivate: false } }],
    } } } });
    if (url.pathname === '/repos/' + repo + '/branches') return Response.json([{ name: 'work', commit: { sha } }]);
    if (url.searchParams.get('sha') === sha && auth) return Response.json([commit(sha, newer), commit(sha, newer)]);
    if (url.searchParams.get('sha') === sha) {
      expect(auth).toBe(false);
      verified++;
      return Response.json([commit(sha, newer)]);
    }
  });
  const result = await refreshPersonalActivity(null, request, 'test-token', now);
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
  expect((await refreshPersonalActivity(null, request, 'expired', now))?.item.repo).toBe(own);
});

test('cache-only discovery requires renewed visibility and immutable authorship', async () => {
  const cache = { verifiedAt: now, item: { repo, sha, date: newer, message: '', url: '' } };
  const checks = [new Response(null, { status: 404 }), new Response(null, { status: 429 }),
    new Response(null, { status: 503 }), Response.json([commit(sha, newer, 2)])];
  for (const failure of checks) {
    expect(await refreshPersonalActivity(cache, mock(url =>
      url.pathname.endsWith('/commits') ? failure : undefined), '', now)).toBeNull();
  }
  expect((await refreshPersonalActivity(cache, mock(url =>
    url.searchParams.get('sha') === sha ? Response.json([commit(sha, newer)]) : undefined), '', now))?.cached).toBe(true);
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
  expect(await refreshPersonalActivity(null, request, '', now)).toBeNull();
});

test('the busiest public repository wins over a newer single commit, without duplicate SHA inflation', async () => {
  const one = 'c'.repeat(40), two = 'd'.repeat(40), three = 'e'.repeat(40);
  const earlier = '2026-01-07T08:00:00.000Z';
  const later = '2026-01-07T09:00:00.000Z';
  const request = mock((url, auth) => {
    if (url.pathname === '/search/commits') return Response.json({ items: [
      { ...commit(sha, newer), repository: publicRepo(own) },
      { ...commit(one, earlier), repository: publicRepo(repo) },
      { ...commit(two, later), repository: publicRepo(repo) },
      { ...commit(three, date), repository: publicRepo(repo) },
    ] });
    if (url.pathname === '/repos/' + repo + '/commits') {
      if (!auth && url.searchParams.get('sha') === two) return Response.json([commit(two, later)]);
      if (auth) return Response.json([commit(one, earlier), commit(two, later), commit(two, later), commit(three, date)]);
    }
    if (url.pathname === '/repos/' + own + '/commits') return Response.json([commit(sha, newer)]);
  });
  const result = await refreshPersonalActivity(null, request, 'test-token', now);
  expect(result?.item.repo).toBe(repo);
  expect(result?.item.sha).toBe(two);
  expect(result?.commitCount).toBe(2);
});

test('ties prefer latest commit and an expired window never returns cached activity', async () => {
  const request = mock((url, auth) => {
    if (url.pathname === '/search/commits') return Response.json({ items: [
      { ...commit(old, '2026-01-07T08:00:00Z'), repository: publicRepo(repo) },
      { ...commit(sha, newer), repository: publicRepo(own) },
    ] });
    if (!auth && url.searchParams.get('sha') === sha) return Response.json([commit(sha, newer)]);
  });
  expect((await refreshPersonalActivity(null, request, 'test-token', now))?.item.repo).toBe(own);
  const cache = { verifiedAt: now, item: { repo, sha, date: newer, message: '', url: '' } };
  expect(await refreshPersonalActivity(cache, request, 'test-token', now + 2 * 86400000)).toBeNull();
});
