import { timingSafeEqual } from "node:crypto";
import { applyContributionScores } from "@/lib/members";
import { getLiveContributionScores } from "@/lib/github";
import { getDb } from "@/lib/firebase-admin";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

function isAuthorized(header: string | null, secret: string | undefined): boolean {
  if (!header || !secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(header);
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

/** Vercel Cron (daily) — persists GitHub contribution scores onto member documents. */
export async function GET(request: Request) {
  if (!isAuthorized(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!getDb()) return NextResponse.json({ error: "Firestore is not configured" }, { status: 500 });

  const scores = await getLiveContributionScores();
  const { updated } = await applyContributionScores(scores);
  return NextResponse.json({ contributors: scores.size, updated });
}
