const login = 'amansanoj';
const accountId = 72658023;
const api = 'https://api.github.com';
const headers = { Accept: 'application/vnd.github+json' };

export type PublicActivity = { repo: string; message: string; sha: string; date: string; url: string };
export type ActivitySnapshot = { item: PublicActivity; verifiedAt: number; cached?: boolean; commitCount?: number };
type Repository = { full_name: string; private?: boolean; visibility?: string };
type Commit = {
  sha: string;
  author?: { id: number; login: string };
  commit?: { message: string; committer?: { date: string } };
  repository?: Repository;
};
type Event = { repo?: { name: string }; public?: boolean; type?: string; payload?: { head?: string; ref?: string } };

const validRepo = (repo: string) => /^[\w-]+\/[\w.-]+$/.test(repo) && !/\/\.{1,2}$/.test(repo);
const validSha = (sha: string) => /^[a-f0-9]{40}$/.test(sha);
const publicRepo = (repo?: Repository) => repo?.private === false && (repo.visibility ?? 'public') === 'public';
const list = <T>(value: unknown): T[] => Array.isArray(value) ? value : [];

function eligible(repo: string, commit: Commit): PublicActivity | null {
  if (!validRepo(repo) || !validSha(commit.sha) || commit.author?.id !== accountId ||
      commit.author.login?.toLowerCase() !== login) return null;
  const date = Date.parse(commit.commit?.committer?.date ?? '');
  const message = commit.commit?.message?.split(/\r?\n/, 1)[0];
  if (!Number.isFinite(date) || typeof message !== 'string') return null;
  return { repo, message, sha: commit.sha, date: new Date(date).toISOString(),
    url: `https://github.com/${repo}/commit/${commit.sha}` };
}

export async function refreshPersonalActivity(
  cache: ActivitySnapshot | null, request = fetch,
  token = process.env.PORTFOLIO_PROD_PUBLIC_ACTIVITY_RO, now = Date.now(),
): Promise<ActivitySnapshot | null> {
  const cutoff = now - 24 * 60 * 60 * 1000;
  const since = new Date(cutoff).toISOString();
  const until = new Date(now).toISOString();
  const recent = (item: PublicActivity) => { const time = Date.parse(item.date); return time >= cutoff && time <= now; };
  const signal = AbortSignal.timeout(60000);
  let credential = token;
  async function json(path: string, authenticated = true, body?: object) {
    const send = (credential?: string) => request(api + path, {
      headers: { ...headers, ...(credential && { Authorization: `Bearer ${credential}` }),
        ...(body && { 'Content-Type': 'application/json' }) },
      redirect: 'error', signal: authenticated ? signal : AbortSignal.timeout(5000), ...(body && { method: 'POST', body: JSON.stringify(body) }),
    });
    try {
      const usedCredential = authenticated ? credential : undefined;
      let response = await send(usedCredential);
      if (usedCredential && [401, 403, 429].includes(response.status)) {
        credential = undefined;
        if (!body) response = await send();
      }
      if (response.ok) return await response.json();
    } catch { /* Independent sources can continue; verification still fails closed. */ }
    return null;
  }

  const query = new URLSearchParams({ q: `author:${login} is:public committer-date:>=${since}`, sort: 'committer-date', order: 'desc', per_page: '100' });
  const [search, events, owned, contributions] = await Promise.all([
    json('/search/commits?' + query),
    Promise.all([1, 2, 3].map(page => json(`/users/${login}/events/public?per_page=100&page=${page}`))),
    Promise.all([1, 2, 3].map(page => json(`/users/${login}/repos?sort=pushed&per_page=100&page=${page}`))),
    token ? json('/graphql', true, { query: `{ user(login: "${login}") { contributionsCollection {
      commitContributionsByRepository(maxRepositories: 100) { repository { nameWithOwner isPrivate } }
    } } }` }) : null,
  ]);
  const repositories = new Map<string, Set<string>>();
  const canonicalNames = new Map<string, string>();
  const candidates = new Map<string, PublicActivity>();
  function add(repo: string, ref?: string) {
    if (!validRepo(repo)) return;
    const key = repo.toLowerCase();
    if (!canonicalNames.has(key)) canonicalNames.set(key, repo);
    const name = canonicalNames.get(key)!;
    if (!repositories.has(name)) repositories.set(name, new Set());
    if (ref) repositories.get(name)!.add(ref);
  }
  function collect(repo: string, commits: Commit[]) {
    for (const commit of commits) {
      const item = eligible(repo, commit);
      if (item && recent(item)) candidates.set(repo.toLowerCase() + ':' + item.sha, item);
    }
  }
  for (const event of events.flatMap(page => list<Event>(page))) {
    if (event.public !== true || !event.repo) continue;
    add(event.repo.name, event.type === 'PushEvent' ? event.payload?.head ?? event.payload?.ref : undefined);
  }
  // A previous snapshot may help rediscover a repository, but a single
  // cached commit cannot establish its contribution count in a new window.
  const cachedItem = cache?.item && cache.verifiedAt <= now && recent(cache.item) &&
    validRepo(cache.item.repo) && validSha(cache.item.sha) ? cache.item : null;
  if (cachedItem) add(cachedItem.repo);
  function collectSearch(value: unknown) {
    for (const commit of list<Commit>((value as { items?: unknown } | null)?.items)) {
      if (!commit.repository || !publicRepo(commit.repository)) continue;
      add(commit.repository.full_name);
      collect(commit.repository.full_name, [commit]);
    }
  }
  collectSearch(search);
  for (const repo of owned.flatMap(page => list<Repository>(page))) if (publicRepo(repo)) add(repo.full_name);
  for (const { repository } of list<{ repository: { nameWithOwner: string; isPrivate: boolean } }>(
    contributions?.data?.user?.contributionsCollection?.commitContributionsByRepository)) {
    if (repository.isPrivate === false) add(repository.nameWithOwner);
  }

  // Fetch default histories and recent push refs before enumerating branches.
  // The smaller anonymous budget reserves requests for public verification.
  let budget = credential ? 380 : 38;
  let anonymousBudget = 38;
  async function discover(path: string) {
    if (budget <= 0 || (!credential && anonymousBudget-- <= 0)) return null;
    budget--;
    return json(path);
  }
  // Search is limited to 1,000 indexed results. Direct histories below
  // cover discovered public refs, including non-default branches.
  const searchPages = Math.min(10, Math.ceil(Number(search?.total_count ?? 0) / 100));
  for (let page = 2; page <= searchPages && budget > 0 && !signal.aborted; page++) {
    const params = new URLSearchParams(query);
    params.set('page', String(page));
    collectSearch(await discover('/search/commits?' + params));
  }
  const histories = new Set<string>();
  async function history(repo: string, ref?: string) {
    const key = repo.toLowerCase() + ':' + (ref ?? 'DEFAULT');
    if (histories.has(key)) return;
    histories.add(key);
    const params = new URLSearchParams({ author: login, since, until, per_page: '100' });
    if (ref) params.set('sha', ref);
    for (let page = 1; budget > 0 && !signal.aborted; page++) {
      params.set('page', String(page));
      const commits = list<Commit>(await discover(`/repos/${repo}/commits?${params}`));
      collect(repo, commits);
      if (commits.length < 100 || (!credential && anonymousBudget <= 0)) break;
    }
  }
  async function batch<T>(items: T[], action: (item: T) => Promise<void>) {
    for (let offset = 0; offset < items.length && budget > 0 && !signal.aborted; offset += 8) {
      await Promise.all(items.slice(offset, offset + 8).map(action));
    }
  }
  const refs = [...repositories];
  await batch(refs.flatMap(([repo, heads]) => [...heads].map(head => ({ repo, head }))),
    ({ repo, head }) => history(repo, head));
  await batch(refs, ([repo]) => history(repo));
  await batch(refs, async ([repo, heads]) => {
    for (let page = 1; budget > 0 && !signal.aborted; page++) {
      const branches = list<{ name: string; commit: { sha: string } }>(
        await discover(`/repos/${repo}/branches?per_page=100&page=${page}`));
      for (const branch of branches) {
        if (budget <= 0 || signal.aborted) break;
        if (!heads.has(branch.commit.sha)) await history(repo, branch.commit.sha || branch.name);
      }
      if (branches.length < 100 || (!credential && anonymousBudget <= 0)) break;
    }
  });

  // Rank by distinct authored commits in the rolling window, not by
  // push events or branch appearances. Break ties by newest commit, then name.
  const groups = new Map<string, PublicActivity[]>();
  for (const item of candidates.values()) {
    const key = item.repo.toLowerCase();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(item);
  }
  for (const items of groups.values()) items.sort((a,b) => b.date.localeCompare(a.date) || a.sha.localeCompare(b.sha));
  const ranked = [...groups.values()].sort((a,b) =>
    b.length - a.length || b[0].date.localeCompare(a[0].date) || a[0].repo.toLowerCase().localeCompare(b[0].repo.toLowerCase()));

  async function verify(candidate: PublicActivity) {
    // Exact anonymous SHA lookup establishes current visibility and authorship.
    const commits = list<Commit>(await json(
      `/repos/${candidate.repo}/commits?sha=${candidate.sha}&per_page=1`, false));
    const match = commits.find(commit => commit.sha === candidate.sha);
    const item = match && eligible(candidate.repo, match);
    return item && recent(item) ? item : null;
  }
  for (const items of ranked.slice(0, 12)) {
    const item = await verify(items[0]);
    if (item) return { item, verifiedAt: now, commitCount: items.length };
  }
  // Do not present an old cached snapshot as the winner of a new ranking.
  if (cachedItem && !ranked.length) {
    const item = await verify(cachedItem);
    if (item) return { item, verifiedAt: now, cached: true };
  }
  return null;
}
