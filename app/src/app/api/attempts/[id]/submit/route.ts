import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { computeResult, loadAttempt } from "@/lib/scoring";

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const attempt = await loadAttempt(id);
  if (!attempt) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (!attempt.submittedAt) {
    const { score } = computeResult(attempt);
    await db.attempt.update({ where: { id }, data: { submittedAt: new Date(), score } });
  }
  return NextResponse.json({ ok: true });
}
