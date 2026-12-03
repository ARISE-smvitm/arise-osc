"use client";

import Link from "next/link";
import { useState } from "react";
import { Search, Star, GitFork, CircleDot, ArrowRight, Filter } from "lucide-react";
import type { RepoSummary } from "@/lib/github";

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6", JavaScript: "#f1e05a", Python: "#3572a5", Rust: "#dea584",
  Go: "#00add8", "C++": "#f34b7d", C: "#555555", "C#": "#178600", Java: "#b07219",
  Kotlin: "#a97bff", Swift: "#f05138", CSS: "#663399", HTML: "#e34c26", Vue: "#41b883",
  Svelte: "#ff3e00", Ruby: "#701516", Shell: "#89e051", Dart: "#00b4ab", PHP: "#4f5d95",
};

function timeAgo(iso: string): string {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (seconds < 3600) return `${Math.max(1, Math.floor(seconds / 60))}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  const days = Math.floor(seconds / 86400);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

export default function ProjectsGrid({ repos }: { repos: RepoSummary[] }) {
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("ALL");

  const languages = ["ALL", ...new Set(repos.map((repo) => repo.language).filter((value): value is string => Boolean(value)))];

  const filtered = repos.filter((repo) => {
    const haystack = `${repo.name} ${repo.description ?? ""} ${repo.topics.join(" ")}`.toLowerCase();
    const matchesSearch = !search || haystack.includes(search.toLowerCase());
    const matchesLanguage = language === "ALL" || repo.language === language;
    return matchesSearch && matchesLanguage;
  });

  return (
    <>
      {/* Filter Bar */}
      <div className="mt-8 flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 md:flex-row md:items-center">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search repositories, topics, descriptions..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface)] py-2 pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#FF2A6D] focus:outline-hidden"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="px-1 font-medium text-[var(--text-muted)]">Language:</span>
          {languages.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setLanguage(option)}
              className={`rounded-full px-3 py-1 font-medium transition-colors ${
                language === option
                  ? "bg-[#0A0A0A] text-white dark:bg-white dark:text-[#0A0A0A]"
                  : "border border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[#FF2A6D] hover:text-[#FF2A6D]"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        {filtered.length === 0 ? (
          <div className="col-span-full rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface)] py-16 text-center">
            <Filter className="mx-auto mb-2 h-8 w-8 text-[var(--text-muted)]" />
            <p className="font-mono text-sm text-[var(--text-secondary)]">No repositories match those filters.</p>
            <button type="button" onClick={() => { setSearch(""); setLanguage("ALL"); }} className="mt-3 font-mono text-xs text-[#FF2A6D] hover:underline">
              Clear filters
            </button>
          </div>
        ) : (
          filtered.map((repo) => (
            <Link
              key={repo.name}
              href={`/projects/${repo.name}`}
              className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 transition-all hover:-translate-y-0.5 hover:border-[#FF2A6D] hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    {repo.language && <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: LANGUAGE_COLORS[repo.language] ?? "#94a3b8" }} />}
                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--text-secondary)]">{repo.language ?? "Unknown"}</span>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">pushed {timeAgo(repo.pushedAt)}</span>
                </div>
                <h2 className="mt-2 font-mono text-lg font-bold text-[var(--text-primary)] transition-colors group-hover:text-[#FF2A6D]">
                  {repo.fullName}
                </h2>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                  {repo.description ?? "No description yet — read the README to see what this is about."}
                </p>
                {repo.topics.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {repo.topics.slice(0, 6).map((topic) => (
                      <span key={topic} className="rounded border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                        {topic}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 font-mono text-xs text-[var(--text-muted)]">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1" title="Stars"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />{repo.stars}</span>
                  <span className="inline-flex items-center gap-1" title="Forks"><GitFork className="h-3.5 w-3.5 text-[var(--text-muted)]" />{repo.forks}</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#FF2A6D]" title="Open issues"><CircleDot className="h-3.5 w-3.5 text-[#FF2A6D]" />{repo.openIssues}</span>
                </div>
                <span className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)] transition-colors group-hover:text-[#FF2A6D]">
                  <span>Details &amp; issues</span>
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))
        )}
      </div>
    </>
  );
}
