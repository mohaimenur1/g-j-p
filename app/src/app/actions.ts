"use server";

import { redirect } from "next/navigation";
import { createMockAttempt } from "@/lib/buildExam";
import { db } from "@/lib/db";

export async function startMock(examTypeId: string) {
  const id = await createMockAttempt(examTypeId);
  if (!id) redirect("/");
  redirect(`/attempt/${id}`);
}

const TOPIC_EXAM_MAX_Q = 20;
const SECONDS_PER_Q = 36; // ~ 1 min per 100 q × 0.6 — adjust to taste
const TOPIC_NEGATIVE = 0.25;

/** Timed exam on a single topic: up to 20 random questions, 36s each, 0.25 negative. */
export async function startTopicExam(topicId: string) {
  const topic = await db.topic.findUnique({ where: { id: topicId }, include: { subject: true } });
  if (!topic) redirect("/");
  const pool = await db.question.findMany({ where: { topicId }, select: { id: true } });
  if (pool.length === 0) redirect("/");
  const picked = pool.sort(() => Math.random() - 0.5).slice(0, TOPIC_EXAM_MAX_Q);
  const a = await db.attempt.create({
    data: {
      mode: "TOPIC_EXAM",
      title: `${topic.subject.nameEn} › ${topic.nameEn}`,
      durationSec: picked.length * SECONDS_PER_Q,
      negativeMark: TOPIC_NEGATIVE,
      questions: { create: picked.map((q, order) => ({ questionId: q.id, order })) },
    },
  });
  redirect(`/attempt/${a.id}`);
}
