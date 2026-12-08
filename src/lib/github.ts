// Repository checks, read from the GitHub API once per build.

interface RepoInfo {
  license: string | null;
  archived: boolean;
}

interface ApiRepo {
  full_name: string;
  archived: boolean;
  license: { spdx_id: string } | null;
}

const ORG_REPOS_URL = 'https://api.github.com/orgs/matinfo-tech/repos?type=public&per_page=100';
const isCi = Boolean(process.env.GITHUB_ACTIONS);

let cache: Promise<Map<string, RepoInfo> | null> | undefined;

async function fetchRepos(): Promise<Map<string, RepoInfo> | null> {
  // The dev server would spend the unauthenticated rate limit on reloads.
  if (import.meta.env.DEV) return null;

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'matinfo-tech-website',
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  try {
    const response = await fetch(ORG_REPOS_URL, { headers });
    if (!response.ok) throw new Error(`GitHub API answered ${response.status}`);
    const repos = (await response.json()) as ApiRepo[];
    return new Map(
      repos.map((repo) => [
        repo.full_name,
        {
          license: repo.license?.spdx_id ?? null,
          archived: repo.archived,
        },
      ]),
    );
  } catch (error) {
    // In CI a failed fetch stops the deploy, so the last good site stays online.
    if (isCi) throw error;
    console.warn(`[github] Repositories are not checked: ${(error as Error).message}`);
    return null;
  }
}

/**
 * Fails the build when a listed repository is not public, is archived,
 * or has a different license from its content entry.
 * Skipped in dev, and locally when GitHub cannot be reached.
 */
export async function checkRepository(repo: string, expectedLicense: string): Promise<void> {
  cache ??= fetchRepos();
  const repos = await cache;
  if (!repos) return;

  const info = repos.get(repo);
  if (!info) throw new Error(`${repo} is not a public repository of the organization`);
  if (info.archived) throw new Error(`${repo} is archived`);
  if (info.license !== expectedLicense) {
    throw new Error(`${repo}: license is ${info.license} on GitHub, ${expectedLicense} in the content entry`);
  }
}
