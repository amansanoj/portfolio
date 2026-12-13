// Never send a token to the verification endpoint. Even an overprivileged
// local token must not turn a private commit into a public activity item.
const query = new URLSearchParams({
  q: 'author:amansanoj is:public -repo:amansanoj/portfolio merge:false',
  sort: 'committer-date', order: 'desc', per_page: '50',
});
const search = `https://api.github.com/search/commits?${query}`;
const maxAge = 7 * 24 * 60 * 60 * 1000;

type Commit = {
  sha: string;
  author?: { id: number; login: string; type: string };
  committer?: { login: string; type: string };
  commit?: { message: string; committer?: { date: string } };
  parents: unknown[];
};
type Hit = Commit & { repository: { full_name: string; private: boolean; visibility?: string } };
export type PublicActivity = { repo: string; message: string; sha: string; date: string; url: string };
export type ActivitySnapshot = { item: PublicActivity; verifiedAt: number };

function validReference(repo: string, sha: string) {
  return typeof repo === 'string' && /^[\w-]+\/(?!\.{1,2}$)[\w.-]+$/.test(repo) &&
    !/^amansanoj\/portfolio$/i.test(repo) && typeof sha === 'string' && /^[a-f0-9]{40}$/.test(sha);
}

function eligible(repo: string, hit: Commit, now: number): PublicActivity | null {
  if (!validReference(repo, hit?.sha)) return null;
  if (hit.author?.id !== 72658023 || hit.author.login?.toLowerCase() !== 'amansanoj' ||
      hit.author.type !== 'User' || hit.committer?.type === 'Bot' || hit.committer?.login?.endsWith('[bot]') ||
      !Array.isArray(hit.parents) || hit.parents.length > 1) return null;
  const timestamp = Date.parse(hit.commit?.committer?.date ?? '');
  if (!Number.isFinite(timestamp) || timestamp > now || typeof hit.commit?.message !== 'string') return null;
  // Publish only the subject. Never persist author emails, bodies or diffs.
  const message = hit.commit.message.split(/[\r\n]/, 1)[0].trim();
  if (!message ||
      /^merge (?:branch|pull request|remote-tracking)/i.test(message) ||
      /^(?:chore|ci|build|deps|maintenance)(?:\([^)]+\))?!?:/i.test(message) ||
      /^(?:auto-?)?(?:regenerate|generated)\b/i.test(message) ||
      /^(?:bump .+ (?:from|to) |update (?:dependencies|.*lockfile|.*\.lock)\b)/i.test(message) ||
      /\bdependabot\b|renovate\[bot\]/i.test(message)) return null;
  return { repo, message, sha: hit.sha, date: new Date(timestamp).toISOString(),
    url: `https://github.com/${repo}/commit/${hit.sha}` };
}

function readSnapshot(cache: ActivitySnapshot | null, now: number) {
  if (!cache?.item || !Number.isFinite(cache.verifiedAt) ||
      cache.verifiedAt > now || now - cache.verifiedAt > maxAge) return null;
  const { repo, sha, message, date } = cache.item;
  if (typeof message !== 'string' || typeof date !== 'string') return null;
  // Sanitize cached identifiers before interpolating an API or HTML link.
  if (!validReference(repo, sha) || !Number.isFinite(Date.parse(date))) return null;
  return { verifiedAt: cache.verifiedAt, item: { repo, message, sha, date,
    url: `https://github.com/${repo}/commit/${sha}` } };
}

export async function refreshPersonalActivity(
  cache: ActivitySnapshot | null, request = fetch, token = process.env.GITHUB_TOKEN, now = Date.now(),
): Promise<ActivitySnapshot | null> {
  const previous = readSnapshot(cache, now);
  const signal = AbortSignal.timeout(5500);
  const headers = { Accept: 'application/vnd.github+json' };
  let candidates: PublicActivity[];
  try {
    const result = await request(search, {
      signal, redirect: 'error', headers: { ...headers, ...(token && { Authorization: `Bearer ${token}` }) },
    });
    if (!result.ok) throw Error('Search unavailable');
    const data = await result.json();
    if (!Array.isArray(data?.items) || data.incomplete_results) throw Error('Incomplete search');
    candidates = (data.items as Hit[])
      .filter(hit => hit?.repository?.private === false && (hit.repository.visibility ?? 'public') === 'public')
      .map(hit => eligible(hit.repository.full_name, hit, now))
      .filter((item): item is PublicActivity => item !== null)
      .sort((a, b) => b.date.localeCompare(a.date));
  } catch {
    // Even if search fails, check cached visibility when the API is reachable.
    candidates = previous ? [previous.item] : [];
  }

  // A search result may be stale after a repository becomes private. Confirm
  // access by SHA anonymously, without requesting file contents or patches.
  const unavailable = new Set<string>();
  let checks = 0;
  for (const { repo, sha } of candidates) {
    if (unavailable.has(repo)) continue;
    if (++checks > 3) break;
    try {
      const response = await request(`https://api.github.com/repos/${repo}/commits?sha=${sha}&per_page=1`,
        { headers, signal, redirect: 'manual' });
      const limited = response.status === 403 && response.headers.get('x-ratelimit-remaining') === '0';
      if (response.status >= 500 || response.status === 429 || limited) throw Error('Temporary failure');
      if (!response.ok) {
        unavailable.add(repo);
        continue;
      }
      const [commit] = await response.json();
      const item = commit?.sha === sha && eligible(repo, commit, now);
      if (item) return { item, verifiedAt: now };
      unavailable.add(repo);
    } catch {
      // Never reuse an item removed from successful public search results.
      return previous && candidates.some(c => c.repo === previous.item.repo && c.sha === previous.item.sha)
        && !unavailable.has(previous.item.repo) ? previous : null;
    }
  }
  return null;
}
