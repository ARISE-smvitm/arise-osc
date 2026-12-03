import { getCommunityStats, GITHUB_ORG, githubHeaders } from "@/lib/github";
import { aggregateRepoContributors, type RepoContributorInput } from "@/lib/leaderboard";

export interface CommunityContributor {
  login: string;
  avatar_url: string;
  contributions: number;
  html_url: string;
}

interface GithubRepository {
  full_name: string;
  archived: boolean;
  fork: boolean;
}

interface GithubMember {
  login: string;
  avatar_url: string;
  html_url: string;
}

/** Uses GITHUB_TOKEN when present — unauthenticated calls share one 60/h budget across all visitors. */
export async function fetchCommunityLeaders(organization = GITHUB_ORG): Promise<CommunityContributor[]> {
  if (organization === GITHUB_ORG) {
    const stats = await getCommunityStats();
    const leaders = stats.contributors.slice(0, 3).map((contributor) => ({
      login: contributor.login,
      avatar_url: contributor.avatarUrl,
      contributions: contributor.contributions,
      html_url: contributor.htmlUrl,
    }));
    if (leaders.length > 0) return leaders;
  } else {
    const headers = githubHeaders();
    const repositoriesResponse = await fetch(
      `https://api.github.com/orgs/${encodeURIComponent(organization)}/repos?sort=updated&per_page=100`,
      { headers, next: { revalidate: 900 } },
    );
    if (!repositoriesResponse.ok) throw new Error(`GitHub organization request failed with status ${repositoriesResponse.status}`);
    const repositories = (await repositoriesResponse.json()) as GithubRepository[];
    const activeRepositories = repositories.filter((repository) => !repository.archived && !repository.fork);
    const repoContributors = await Promise.all(
      activeRepositories.map(async (repository) => {
        const response = await fetch(
          `https://api.github.com/repos/${repository.full_name}/contributors?per_page=100`,
          { headers, next: { revalidate: 900 } },
        );
        if (!response.ok || response.status === 204) return { fullName: repository.full_name, contributors: [] };
        return { fullName: repository.full_name, contributors: (await response.json()) as RepoContributorInput[] };
      }),
    );
    const leaders = aggregateRepoContributors(repoContributors)
      .slice(0, 3)
      .map((contributor) => ({
        login: contributor.login,
        avatar_url: contributor.avatarUrl,
        contributions: contributor.contributions,
        html_url: contributor.htmlUrl,
      }));
    if (leaders.length > 0) return leaders;
  }

  const headers = githubHeaders();
  const membersResponse = await fetch(
    `https://api.github.com/orgs/${encodeURIComponent(organization)}/members?per_page=3`,
    { headers, next: { revalidate: 900 } },
  );
  if (!membersResponse.ok || membersResponse.status === 204) return [];
  const members = (await membersResponse.json()) as GithubMember[];
  return members.map((member) => ({ ...member, contributions: 0 }));
}
