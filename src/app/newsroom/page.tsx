import Link from "next/link";
import { unstable_cache } from "next/cache";
import ReadmeMarkdown from "@/components/ReadmeMarkdown";
import { listNews } from "@/lib/members";
import { isBackendConfigured } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function NewsroomPage() {
  if (!isBackendConfigured()) {
    return (
      <main className="site-page">
        <div className="site-container">
          <p className="eyebrow">Dispatches from ARISE</p>
          <h1 className="page-title">Newsroom</h1>
          <div className="status-card">
            <h2>Newsroom is waiting for Firebase to be configured.</h2>
            <p>Set <code>FIREBASE_SERVICE_ACCOUNT_KEY</code> (or the discrete <code>FIREBASE_*</code> admin variables) in the deployment environment, then restart the server to load published dispatches.</p>
          </div>
        </div>
      </main>
    );
  }
  const items = await unstable_cache(() => listNews(100), ["newsroom-items"], { revalidate: 300 })();
  return (
    <main className="site-page">
      <div className="site-container">
        <p className="eyebrow">Dispatches from ARISE</p>
        <h1 className="page-title">Newsroom</h1>
        <div className="resource-grid mt-12">
          {items.map((item) => (
            <article key={item.id} className="resource-card">
              <p className="resource-kind">
                {item.createdAt ? item.createdAt.toLocaleDateString() : "Recent"} / {item.authorName}
              </p>
              <h2>{item.title}</h2>
              <div className="newsroom-body">
                <ReadmeMarkdown content={item.content} />
              </div>
            </article>
          ))}
        </div>
        {items.length === 0 && <p className="mt-12 text-[var(--text-secondary)]">No dispatches yet.</p>}
        <Link className="mt-12 inline-flex font-mono text-xs uppercase text-[#FF2A6D] hover:underline" href="/leaderboard">
          View contributor leaderboard →
        </Link>
      </div>
    </main>
  );
}
