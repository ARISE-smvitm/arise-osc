import Link from "next/link";
import { listOrgRepos, GITHUB_ORG } from "@/lib/github";
import ProjectsGrid from "@/components/ProjectsGrid";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const repos = await listOrgRepos();

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] py-12 text-[var(--text-primary)] sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--border-subtle)] pb-8">
          <div>
            <div className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#FF2A6D]">
              Open Source Index <span className="normal-case text-[var(--text-muted)]">· live from GitHub</span>
            </div>
            <h1 className="text-3xl font-black tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Active Campus Projects
            </h1>
            <p className="mt-2 max-w-2xl text-base text-[var(--text-secondary)]">
              Public repositories built and maintained by the {GITHUB_ORG} GitHub organisation. Star one, read its README, pick an issue, and put it in your portfolio.
            </p>
          </div>
          <a
            href={`https://github.com/${GITHUB_ORG}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#0A0A0A] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#FF2A6D] dark:bg-white dark:text-[#0A0A0A] dark:hover:bg-[#FF2A6D] dark:hover:text-white"
          >
            View org on GitHub <ArrowUpRightIcon />
          </a>
        </div>

        {repos.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface)] px-6 py-20 text-center">
            <p className="font-mono text-xs uppercase tracking-[0.15em] text-[#FF2A6D]">Nothing public yet</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)]">Publish a repository and watch it appear here.</h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-[var(--text-secondary)]">
              Push any public repo to the {GITHUB_ORG} organisation — it shows up on this page with its README, issues and contributors within minutes. The GitHub token used by this site currently sees no public repositories.
            </p>
            <Link href="/learn" className="mt-6 inline-flex items-center gap-2 border-b-2 border-[#FF2A6D] pb-1 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[var(--text-primary)] transition-colors hover:text-[#FF2A6D]">
              New to open source? Start with Learn →
            </Link>
          </div>
        ) : (
          <>
            <ProjectsGrid repos={repos} />
            <p className="mt-8 text-center font-mono text-[0.65rem] uppercase tracking-[0.15em] text-[var(--text-muted)]">
              {repos.length} public {repos.length === 1 ? "repository" : "repositories"} · updated live on every visit
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17L17 7" />
      <path d="M7 7h10v10" />
    </svg>
  );
}
