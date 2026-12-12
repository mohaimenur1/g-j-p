import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const GRACE_MS = 5000;

export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const questionId = body?.questionId;
  const selected = body?.selected ?? null;
  const flagged = Boolean(body?.flagged);
  if (typeof questionId !== "string" || !(selected === null || [0, 1, 2, 3].includes(selected))) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  const attempt = await db.attempt.findUnique({ where: { id } });
  if (!attempt) return NextResponse.json({ error: "not found" }, { status: 404 });
  const endsAt = attempt.startedAt.getTime() + (attempt.durationSec ?? 0) * 1000;
  if (attempt.submittedAt || Date.now() > endsAt + GRACE_MS) {
    return NextResponse.json({ error: "closed" }, { status: 409 });
  }
  await db.attemptQuestion.update({
    where: { attemptId_questionId: { attemptId: id, questionId } },
    data: { selected, flagged },
  });
  return NextResponse.json({ ok: true });
}
