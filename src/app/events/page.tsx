import { Calendar, MapPin, Users, CheckCircle2 } from "lucide-react";
import { listUpcomingEvents, formatEventDate } from "@/lib/events";
import { isBackendConfigured } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  if (!isBackendConfigured()) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] py-12 text-[var(--text-primary)] sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <header className="border-b border-[var(--border-subtle)] pb-8">
            <div className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#FF2A6D]">Campus Hackathons &amp; Workshops</div>
            <h1 className="text-3xl font-black tracking-tight text-[var(--text-primary)] sm:text-4xl">Community Events</h1>
          </header>
          <div className="status-card mt-8">
            <h2>Events are waiting for Firebase to be configured.</h2>
            <p>Set <code>FIREBASE_SERVICE_ACCOUNT_KEY</code> (or the discrete <code>FIREBASE_*</code> admin variables) in the deployment environment, then restart the server to load community events.</p>
          </div>
        </div>
      </div>
    );
  }

  const events = await listUpcomingEvents(50);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] py-12 text-[var(--text-primary)] sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="border-b border-[var(--border-subtle)] pb-8">
          <div className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#FF2A6D]">
            Campus Hackathons &amp; Workshops
          </div>
          <h1 className="text-3xl font-black tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Community Events
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[var(--text-secondary)]">
            Live technical gatherings, open-source sprints, and peer-to-peer workshops organized by SMVITM technical clubs.
          </p>
        </div>

        {/* Upcoming Section */}
        <div className="mt-10">
          <h2 className="mb-6 flex flex-wrap items-center gap-2 text-xl font-bold text-[var(--text-primary)]">
            <span>Upcoming Sprints &amp; Sessions</span>
            {events.some((event) => event.registrationOpen) && (
              <span className="rounded-full border border-[#FF2A6D]/30 bg-[#FF2A6D]/10 px-2.5 py-0.5 font-mono text-xs font-medium text-[#FF2A6D]">
                Open Registration
              </span>
            )}
          </h2>

          {events.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--surface)] p-12 text-center">
              <p className="font-semibold text-[var(--text-primary)]">No upcoming events yet.</p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">The next sprint or workshop will appear here as soon as an admin publishes it.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 transition-colors hover:border-[#FF2A6D]"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <span className="whitespace-nowrap rounded border border-[#FF2A6D]/30 bg-[#FF2A6D]/10 px-2 py-0.5 font-mono text-xs font-semibold text-[#FF2A6D]">
                        {event.type}
                      </span>
                      <span className="truncate font-mono text-xs text-[var(--text-muted)]">
                        Organized by {event.organisation}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[var(--text-primary)]">{event.title}</h3>
                    {event.description && <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">{event.description}</p>}

                    <div className="mt-5 space-y-2 border-t border-[var(--border-subtle)] pt-4 font-mono text-xs text-[var(--text-secondary)]">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-[#FF2A6D]" />
                        <span>Date: {formatEventDate(event.startsAt)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-[var(--text-muted)]" />
                        <span>Venue: {event.venue}</span>
                      </div>
                      {event.registrationDeadline && (
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-[var(--text-muted)]" />
                          <span>Registration Closes: {formatEventDate(event.registrationDeadline)}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                    <span className="flex items-center gap-1.5 font-mono text-xs">
                      {event.registrationOpen ? (
                        <><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /><span className="text-emerald-700 dark:text-emerald-400">Open to all SMVITM students</span></>
                      ) : (
                        <span className="text-[var(--text-muted)]">Registration closed</span>
                      )}
                    </span>
                    <span className="font-mono text-[0.65rem] uppercase tracking-[0.1em] text-[var(--text-muted)]">{event.organisation}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
