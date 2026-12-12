import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { computeResult, loadAttempt } from "@/lib/scoring";

// Saves a finished practice session so it shows up in history, weak topics and review.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as {
    title?: string; seconds?: number; answers?: { questionId: string; selected: number | null }[];
  } | null;
  const answers = body?.answers;
  if (!body?.title || !Array.isArray(answers) || answers.length === 0 || answers.length > 500) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  const seconds = Math.min(Math.max(Math.round(body.seconds ?? 0), 0), 86400);
  const valid = await db.question.findMany({ where: { id: { in: answers.map((a) => a.questionId) } }, select: { id: true } });
  const ok = new Set(valid.map((v) => v.id));
  const rows = answers.filter((a) => ok.has(a.questionId) && (a.selected === null || [0, 1, 2, 3].includes(a.selected)));
  if (rows.length === 0) return NextResponse.json({ error: "bad request" }, { status: 400 });

  const now = Date.now();
  const created = await db.attempt.create({
    data: {
      mode: "PRACTICE", title: body.title.slice(0, 200),
      startedAt: new Date(now - seconds * 1000), submittedAt: new Date(now),
      questions: { create: rows.map((a, order) => ({ questionId: a.questionId, selected: a.selected, order })) },
    },
  });
  const full = await loadAttempt(created.id);
  await db.attempt.update({ where: { id: created.id }, data: { score: computeResult(full!).score } });
  return NextResponse.json({ id: created.id });
}
