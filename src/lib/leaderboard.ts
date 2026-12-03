export interface ContributorStats {
  login: string;
  contributions: number;
  pullRequests?: number;
  issues?: number;
  type?: string;
}

export interface RepoContributorInput {
  login?: string | null;
  contributions?: number | null;
  avatar_url?: string | null;
  html_url?: string | null;
  type?: string | null;
}

export interface AggregatedContributor {
  login: string;
  avatarUrl: string;
  htmlUrl: string;
  contributions: number;
  repoCount: number;
  score: number;
}

export function normalizeGithubHandle(handle: string | null | undefined): string {
  return (handle ?? "").trim().replace(/^@+/, "").toLowerCase();
}

export function isBotContributor(login: string | null | undefined, type?: string | null): boolean {
  if (type && type.toLowerCase() === "bot") return true;
  const normalized = normalizeGithubHandle(login);
  return !normalized || normalized.includes("[bot]");
}

function nonNegativeInt(value: number | null | undefined): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.floor(value));
}

export function calculateScore(stats: Pick<ContributorStats, "contributions" | "pullRequests" | "issues">): number {
  return nonNegativeInt(stats.pullRequests) * 5 + nonNegativeInt(stats.issues) * 2 + nonNegativeInt(stats.contributions);
}

export function aggregateContributorScores(
  repositories: Array<{ contributors: ContributorStats[] }>,
): Map<string, number> {
  const scores = new Map<string, number>();
  for (const repository of repositories) {
    for (const contributor of repository.contributors) {
      if (isBotContributor(contributor.login, contributor.type)) continue;
      const handle = normalizeGithubHandle(contributor.login);
      if (!handle) continue;
      scores.set(handle, (scores.get(handle) ?? 0) + calculateScore(contributor));
    }
  }
  return scores;
}

export function aggregateRepoContributors(
  repositories: Array<{ fullName: string; contributors: RepoContributorInput[] }>,
): AggregatedContributor[] {
  const byHandle = new Map<
    string,
    { login: string; avatarUrl: string; htmlUrl: string; contributions: number; repoSet: Set<string> }
  >();

  for (const repo of repositories) {
    for (const contributor of repo.contributors) {
      if (isBotContributor(contributor.login, contributor.type)) continue;
      const displayLogin = (contributor.login ?? "").trim();
      const key = normalizeGithubHandle(displayLogin);
      if (!key) continue;

      const count = nonNegativeInt(contributor.contributions);
      const current = byHandle.get(key);
      if (current) {
        current.contributions += count;
        current.repoSet.add(repo.fullName);
        if (!current.avatarUrl && contributor.avatar_url) current.avatarUrl = contributor.avatar_url;
      } else {
        byHandle.set(key, {
          login: displayLogin,
          avatarUrl: contributor.avatar_url ?? "",
          htmlUrl: contributor.html_url ?? `https://github.com/${displayLogin}`,
          contributions: count,
          repoSet: new Set([repo.fullName]),
        });
      }
    }
  }

  return [...byHandle.values()]
    .map((entry) => ({
      login: entry.login,
      avatarUrl: entry.avatarUrl,
      htmlUrl: entry.htmlUrl,
      contributions: entry.contributions,
      repoCount: entry.repoSet.size,
      score: entry.contributions,
    }))
    .sort((a, b) => b.contributions - a.contributions || a.login.localeCompare(b.login));
}
