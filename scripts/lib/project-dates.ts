export type ActivityCache = Record<string, string>;

export function projectRepository(links: {label: string; url: string}[]) {
  for (const {url, label} of links) {
    if (label !== 'GitHub') continue;
    const match = /^https:\/\/github\.com\/([\w-]+\/[\w.-]+)\/?$/i.exec(url);
    const repo = match?.[1].replace(/\.git$/i, '').toLowerCase();
    if (repo && !/^amansanoj\/portfolio(?:-v\d+)?$/.test(repo)) return repo;
  }
}

export async function refreshProjectDates(
  repositories: string[], cache: ActivityCache, request = fetch, token = process.env.GITHUB_TOKEN,
) {
  const refreshed = { ...cache };
  await Promise.all([...new Set(repositories)].map(async repo => {
    try {
      // With no sha parameter, GitHub lists commits from the default branch.
      const response = await request(`https://api.github.com/repos/${repo}/commits?per_page=1`, {
        headers: {
          Accept: 'application/vnd.github+json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        signal: AbortSignal.timeout(4000),
      });
      if (!response.ok) return;
      const commits = await response.json();
      const date = commits?.[0]?.commit?.committer?.date;
      if (typeof date === 'string' && Number.isFinite(Date.parse(date))) {
        refreshed[repo] = new Date(date).toISOString();
      }
    } catch { /* Keep the last verified date when the API is unavailable. */ }
  }));
  return refreshed;
}
