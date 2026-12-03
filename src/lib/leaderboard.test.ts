import {
  aggregateContributorScores,
  aggregateRepoContributors,
  calculateScore,
  isBotContributor,
  normalizeGithubHandle,
} from "./leaderboard";

describe("leaderboard scoring", () => {
  it("weights pull requests, issues, and commits", () => {
    expect(calculateScore({ pullRequests: 2, issues: 3, contributions: 4 })).toBe(20);
  });

  it("clamps negative and non-finite inputs to zero", () => {
    expect(calculateScore({ pullRequests: -2, issues: Number.NaN, contributions: 3.9 })).toBe(3);
  });

  it("normalizes GitHub handles by trimming, stripping leading @, and lowercasing", () => {
    expect(normalizeGithubHandle("  @Swasthik-Dev ")).toBe("swasthik-dev");
    expect(normalizeGithubHandle(null)).toBe("");
  });

  it("detects bot contributors by login suffix or GitHub type", () => {
    expect(isBotContributor("dependabot[bot]")).toBe(true);
    expect(isBotContributor("renovate-runner", "Bot")).toBe(true);
    expect(isBotContributor("alice", "User")).toBe(false);
  });

  it("aggregates contributors case-insensitively across repositories and excludes bots", () => {
    const scores = aggregateContributorScores([
      {
        contributors: [
          { login: "Alice", contributions: 3, pullRequests: 1 },
          { login: "dependabot[bot]", contributions: 50 },
        ],
      },
      { contributors: [{ login: " @alice ", contributions: 2, issues: 2 }] },
    ]);
    expect(scores.get("alice")).toBe(14);
    expect(scores.has("dependabot[bot]")).toBe(false);
  });

  it("merges mixed-case GitHub logins across repos and counts unique repos accurately", () => {
    const aggregated = aggregateRepoContributors([
      {
        fullName: "ARISE-smvitm/arise-osc",
        contributors: [
          { login: "Swasthik", contributions: 10, avatar_url: "https://a.test/1.png", html_url: "https://github.com/Swasthik" },
          { login: "dependabot[bot]", contributions: 99, type: "Bot" },
        ],
      },
      {
        fullName: "ARISE-smvitm/timetable",
        contributors: [
          { login: "swasthik", contributions: 5 },
          { login: "Poorna", contributions: 15, avatar_url: "https://a.test/2.png" },
        ],
      },
      {
        fullName: "ARISE-smvitm/arise-osc",
        contributors: [{ login: "Swasthik", contributions: 2 }],
      },
    ]);

    expect(aggregated).toHaveLength(2);
    expect(aggregated[0]).toMatchObject({ login: "Swasthik", contributions: 17, repoCount: 2, score: 17 });
    expect(aggregated[1]).toMatchObject({ login: "Poorna", contributions: 15, repoCount: 1, score: 15 });
  });
});
