import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { startTopicExam } from "@/app/actions";
import { getLang, nm, tr } from "@/lib/i18n";
import PracticeSession, { type PQ } from "@/components/PracticeSession";

export const dynamic = "force-dynamic";

function shuffle<T>(a: T[]) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export default async function TopicPractice({ params }: { params: Promise<{ subject: string; topic: string }> }) {
  const { subject, topic } = await params;
  const lang = await getLang();
  const t = await db.topic.findUnique({
    where: { slug: topic },
    include: { subject: true, questions: { include: { bookmark: true } } },
  });
  if (!t || t.subject.slug !== subject || t.questions.length === 0) notFound();

  const questions: PQ[] = shuffle(t.questions).map((q) => ({
    id: q.id, text: q.text,
    options: [q.optionA, q.optionB, q.optionC, q.optionD],
    correct: q.correct, explanation: q.explanation, bookmarked: !!q.bookmark,
  }));

  const keys = ["correct", "wrong", "rightAnswer", "explanation", "next", "finish", "question", "of", "yourScore", "tryAgain", "backToTopics",
    "viewReview", "bookmark", "bookmarked", "report", "reportPrompt", "reportSent"] as const;
  const labels = Object.fromEntries(keys.map((k) => [k, tr(k, lang)])) as React.ComponentProps<typeof PracticeSession>["labels"];

  const backHref = `/practice/${t.subject.slug}`;
  return (
    <div>
      <Link href={backHref} className="text-sm text-brand-ink">{tr("back", lang)}</Link>
      <div className="mt-2 mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{nm(t.subject, lang)} › {nm(t, lang)}</h1>
        <form action={startTopicExam.bind(null, t.id)}>
          <button className="rounded-lg border border-brand px-4 py-2 text-sm font-medium text-brand-ink hover:bg-brand-soft">⏱ {tr("timedExam", lang)}</button>
        </form>
      </div>
      <PracticeSession questions={questions} labels={labels} lang={lang} backHref={backHref} title={`${nm(t.subject, lang)} › ${nm(t, lang)}`} />
    </div>
  );
}
