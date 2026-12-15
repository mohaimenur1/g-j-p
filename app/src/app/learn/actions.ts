"use server";

import { db } from "@/lib/db";
import { loadLessons } from "@/lib/learn";

export type TestQ = { id: string; text: string; options: string[]; correct: number; explanation: string | null };

/** Questions for a test: drawn from the topics of the given lessons, balanced across topics (round-robin). */
export async function buildTest(lessonIds: string[], count: number): Promise<TestQ[]> {
  const ids = new Set(lessonIds.slice(0, 200));
  const names = new Set(loadLessons().filter((l) => ids.has(l.id)).map((l) => l.topic).filter(Boolean));
  if (names.size === 0) return [];
  const rows = await db.question.findMany({ where: { topic: { nameEn: { in: [...names] } } } });
  const byTopic = new Map<string, typeof rows>();
  for (const q of rows.sort(() => Math.random() - 0.5)) byTopic.set(q.topicId, [...(byTopic.get(q.topicId) ?? []), q]);
  const lists = [...byTopic.values()];
  const out: typeof rows = [];
  for (let k = 0; out.length < count && lists.some((l) => l[k]); k++) for (const l of lists) if (l[k] && out.length < count) out.push(l[k]);
  return out.sort(() => Math.random() - 0.5)
    .map((q) => ({ id: q.id, text: q.text, options: [q.optionA, q.optionB, q.optionC, q.optionD], correct: q.correct, explanation: q.explanation }));
}
