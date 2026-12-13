const login = 'amansanoj';
const accountId = 72658023;
const api = 'https://api.github.com';
const headers = { Accept: 'application/vnd.github+json' };

export type PublicActivity = { repo: string; message: string; sha: string; date: string; url: string };
export type ActivitySnapshot = { item: PublicActivity; verifiedAt: number; cached?: boolean };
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
  const signal = AbortSignal.timeout(35000);
  let credential = token;
  async function json(path: string, authenticated = true, body?: object) {
    const send = (credential?: string) => request(api + path, {
      headers: { ...headers, ...(credential && { Authorization: `Bearer ${credential}` }),
        ...(body && { 'Content-Type': 'application/json' }) },
      redirect: 'error', signal: authenticated ? signal : AbortSignal.timeout(1500), ...(body && { method: 'POST', body: JSON.stringify(body) }),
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

  const query = new URLSearchParams({ q: `author:${login} is:public`, sort: 'committer-date', order: 'desc', per_page: '100' });
  const [search, events, owned, contributions] = await Promise.all([
    json('/search/commits?' + query),
    Promise.all([1, 2, 3].map(page => json(`/users/${login}/events/public?per_page=100&page=${page}`))),
    Promise.all([1, 2, 3].map(page => json(`/users/${login}/repos?sort=pushed&per_page=100&page=${page}`))),
    token ? json('/graphql', true, { query: `{ user(login: "${login}") { contributionsCollection {
      commitContributionsByRepository(maxRepositories: 100) { repository { nameWithOwner isPrivate } }
    } } }` }) : null,
  ]);
  const repositories = new Map<string, Set<string>>();
  const candidates = new Map<string, PublicActivity>();
  function add(repo: string, ref?: string) {
    if (!validRepo(repo)) return;
    if (!repositories.has(repo)) repositories.set(repo, new Set());
    if (ref) repositories.get(repo)!.add(ref);
  }
  function collect(repo: string, commits: Commit[]) {
    for (const commit of commits) {
      const item = eligible(repo, commit);
      if (item) candidates.set(repo.toLowerCase() + ':' + item.sha, item);
    }
  }
  for (const event of events.flatMap(page => list<Event>(page))) {
    if (event.public !== true || !event.repo) continue;
    add(event.repo.name, event.type === 'PushEvent' ? event.payload?.head ?? event.payload?.ref : undefined);
  }
  if (cache?.item && now - cache.verifiedAt <= 7 * 86400000 && cache.verifiedAt <= now &&
      validRepo(cache.item.repo) && validSha(cache.item.sha) && Number.isFinite(Date.parse(cache.item.date))) {
    candidates.set(cache.item.repo.toLowerCase() + ':' + cache.item.sha, cache.item);
  }
  for (const commit of list<Commit>(search?.items)) {
    if (!commit.repository || !publicRepo(commit.repository)) continue;
    add(commit.repository.full_name);
    collect(commit.repository.full_name, [commit]);
  }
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
  async function history(repo: string, ref?: string) {
    const params = new URLSearchParams({ author: login, per_page: '15' });
    if (ref) params.set('sha', ref);
    collect(repo, list<Commit>(await discover(`/repos/${repo}/commits?${params}`)));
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
    const branches = list<{ name: string; commit: { sha: string } }>(
      await discover(`/repos/${repo}/branches?per_page=100`));
    for (const branch of branches) {
      if (budget <= 0 || signal.aborted) break;
      if (!heads.has(branch.commit.sha)) await history(repo, branch.name);
    }
  });

  const ordered = [...candidates.values()].sort((a, b) => b.date.localeCompare(a.date));
  for (const candidate of ordered.slice(0, 12)) {
    // Exact-SHA list lookup avoids downloading patches. Anonymous visibility
    // and account ownership must be established in this build, even for cache.
    const commits = list<Commit>(await json(
      `/repos/${candidate.repo}/commits?sha=${candidate.sha}&per_page=1`, false));
    const match = commits.find(commit => commit.sha === candidate.sha);
    const item = match && eligible(candidate.repo, match);
    if (item) return { item, verifiedAt: now, cached: candidate === cache?.item };
  }
  return null;
}
