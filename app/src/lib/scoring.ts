import { db } from "./db";

export type Status = "correct" | "wrong" | "skipped";

/** Loads an attempt with everything needed to score and review it. */
export async function loadAttempt(id: string) {
  return db.attempt.findUnique({
    where: { id },
    include: {
      examType: { include: { blueprint: true, family: true } },
      questions: {
        orderBy: { order: "asc" },
        include: { question: { include: { topic: { include: { subject: true } } } } },
      },
    },
  });
}
type Loaded = NonNullable<Awaited<ReturnType<typeof loadAttempt>>>;

/**
 * Scoring rule:
 *   marks per question = exam totalMarks / blueprint total (1 for BCS: 200/200)
 *   score = correct * marksPerQ  -  wrong * negativeMark
 * negativeMark is an absolute deduction per wrong answer (0.5 for BCS). Skipped = 0.
 */
export function computeResult(a: Loaded) {
  const blueprintTotal = a.examType?.blueprint.reduce((n, b) => n + b.count, 0) ?? 0;
  const marksPerQ = a.examType && blueprintTotal ? a.examType.totalMarks / blueprintTotal : 1;

  const rows = a.questions.map((aq) => {
    const status: Status = aq.selected === null ? "skipped" : aq.selected === aq.question.correct ? "correct" : "wrong";
    return { aq, status };
  });

  const bySubject = new Map<string, { nameBn: string; nameEn: string; correct: number; wrong: number; skipped: number }>();
  for (const { aq, status } of rows) {
    const s = aq.question.topic.subject;
    const e = bySubject.get(s.id) ?? { nameBn: s.nameBn, nameEn: s.nameEn, correct: 0, wrong: 0, skipped: 0 };
    e[status]++;
    bySubject.set(s.id, e);
  }
  const subjects = [...bySubject.values()].map((s) => ({
    ...s,
    total: s.correct + s.wrong + s.skipped,
    score: s.correct * marksPerQ - s.wrong * a.negativeMark,
  }));

  const correct = rows.filter((r) => r.status === "correct").length;
  const wrong = rows.filter((r) => r.status === "wrong").length;
  const skipped = rows.length - correct - wrong;
  const score = correct * marksPerQ - wrong * a.negativeMark;
  const maxScore = rows.length * marksPerQ;
  return { rows, subjects, correct, wrong, skipped, score, maxScore, marksPerQ };
}
