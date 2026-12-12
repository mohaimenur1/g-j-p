import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getLang, tr } from "@/lib/i18n";
import ExamPlayer from "@/components/ExamPlayer";

export const dynamic = "force-dynamic";

export default async function AttemptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lang = await getLang();
  const attempt = await db.attempt.findUnique({
    where: { id },
    include: { questions: { orderBy: { order: "asc" }, include: { question: true } } },
  });
  if (!attempt) notFound();
  if (attempt.submittedAt) redirect(`/result/${id}`);

  const endsAt = attempt.startedAt.getTime() + (attempt.durationSec ?? 0) * 1000;
  const remainingSec = Math.max(0, Math.floor((endsAt - Date.now()) / 1000));

  // NOTE: correct answers and explanations are deliberately NOT sent to the browser.
  const questions = attempt.questions.map((aq) => ({
    id: aq.questionId,
    text: aq.question.text,
    options: [aq.question.optionA, aq.question.optionB, aq.question.optionC, aq.question.optionD],
    selected: aq.selected,
    flagged: aq.flagged,
  }));

  const keys = ["question", "of", "next", "prev", "clear", "flag", "unflag", "submit", "confirmSubmit", "timeLeft", "answered", "flaggedLabel", "unanswered", "palette", "saveError", "cancel"] as const;
  const labels = Object.fromEntries(keys.map((k) => [k, tr(k, lang)])) as Record<(typeof keys)[number], string>;

  return (
    <ExamPlayer
      attemptId={attempt.id}
      title={attempt.title}
      questions={questions}
      remainingSec={remainingSec}
      labels={labels}
      lang={lang}
    />
  );
}
