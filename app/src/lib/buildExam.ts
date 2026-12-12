import { db } from "./db";

function sample<T>(a: T[], n: number) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r.slice(0, n);
}

/**
 * Builds a mock exam from the exam type's blueprint.
 * If the question bank has fewer questions than the blueprint asks for,
 * we use what exists and scale the duration proportionally.
 */
export async function createMockAttempt(examTypeId: string) {
  const exam = await db.examType.findUnique({
    where: { id: examTypeId },
    include: { blueprint: { include: { subject: true }, orderBy: { subject: { slug: "asc" } } } },
  });
  if (!exam) throw new Error("Exam type not found");

  const requested = exam.blueprint.reduce((n, b) => n + b.count, 0);
  const picked: string[] = [];
  for (const b of exam.blueprint) {
    const pool = await db.question.findMany({
      where: { topic: { subjectId: b.subjectId } },
      select: { id: true },
    });
    picked.push(...sample(pool, b.count).map((q) => q.id));
  }
  if (picked.length === 0) return null;

  const durationSec = Math.max(60, Math.round((exam.durationMin * 60 * picked.length) / requested));
  const attempt = await db.attempt.create({
    data: {
      mode: "MOCK",
      title: exam.nameEn,
      examTypeId: exam.id,
      durationSec,
      negativeMark: exam.negativeMark,
      questions: { create: picked.map((questionId, order) => ({ questionId, order })) },
    },
  });
  return attempt.id;
}
