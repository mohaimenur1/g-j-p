import Link from "next/link";
import { notFound } from "next/navigation";
import { marked } from "marked";
import { db } from "@/lib/db";
import { getLang } from "@/lib/i18n";
import { PASS_PCT, SUBJECTS, loadLessons } from "@/lib/learn";
import { CompleteButton, LessonList, ProgressBar } from "@/components/LessonProgress";
import LessonNote from "@/components/LessonNote";
import LessonQuiz from "@/components/LessonQuiz";

export const dynamic = "force-dynamic";

export default async function Lesson({ params }: { params: Promise<{ subject: string; slug: string }> }) {
  const lang = await getLang();
  const bn = lang === "bn";
  const { subject, slug } = await params;
  const list = loadLessons().filter((l) => l.subject === subject);
  const idx = list.findIndex((l) => l.slug === slug);
  if (idx < 0) notFound();
  const l = list[idx];
  const prev = list[idx - 1];
  const next = list[idx + 1];
  const href = (x: typeof l) => `/learn/${x.subject}/${x.slug}`;
  const html = await marked.parse(l.body, { gfm: true });

  const topic = l.topic ? await db.topic.findFirst({ where: { nameEn: l.topic }, include: { subject: true } }) : null;
  const qCount = topic ? await db.question.count({ where: { topicId: topic.id } }) : 0;
  const quizQs = topic && qCount > 0
    ? (await db.question.findMany({ where: { topicId: topic.id } })).sort(() => Math.random() - 0.5).slice(0, 5)
        .map((q) => ({ id: q.id, text: q.text, options: [q.optionA, q.optionB, q.optionC, q.optionD], correct: q.correct, explanation: q.explanation }))
    : [];
  const s = SUBJECTS[subject];
  const items = list.map((x) => ({ id: x.id, href: href(x), title: x.title, minutes: x.minutes }));
  const minLabel = bn ? "মিনিট" : "min";

  const sidebar = (
    <>
      <div className="border-b p-3">
        <div className="font-semibold">{s ? (bn ? s.bn : s.en) : subject}</div>
        <ProgressBar ids={items.map((i) => i.id)} label={bn ? "{n}/{t} সম্পন্ন" : "{n}/{t} done"} />
      </div>
      <LessonList items={items} currentId={l.id} minLabel={minLabel} />
    </>
  );

  return (
    <div className="grid gap-6 md:grid-cols-[18rem_1fr]">
      <aside className="hidden self-start overflow-hidden rounded-xl border bg-surface md:sticky md:top-20 md:block">{sidebar}</aside>

      <article className="min-w-0">
        <Link href="/learn" className="text-sm text-muted hover:text-fg">{bn ? "← সব কোর্স" : "← All courses"}</Link>
        <details className="mt-3 overflow-hidden rounded-xl border bg-surface md:hidden">
          <summary className="cursor-pointer px-3 py-2.5 text-sm font-medium">{bn ? "পাঠ তালিকা" : "Curriculum"} ({idx + 1}/{list.length})</summary>
          {sidebar}
        </details>

        <h1 className="mt-4 text-2xl font-bold md:text-3xl">{l.title}</h1>
        <div className="mt-1 flex flex-wrap gap-x-3 text-sm text-muted">
          <span>{l.minutes} {minLabel}</span>
          {l.importance && <span>{bn ? "গুরুত্ব" : "Importance"}: {l.importance}</span>}
          <span>{l.exams.join(" · ").toUpperCase()}</span>
        </div>
        <div className="mt-3 rounded-lg border border-warn bg-warn-soft px-3 py-2 text-xs text-warn">
          {bn ? "⚠ এআই-খসড়া, যাচাই করা হয়নি। ⚠ চিহ্নিত তথ্য আলাদাভাবে মিলিয়ে নাও।" : "⚠ Unreviewed AI draft. Double-check items marked ⚠."}
        </div>

        <div className="md-body mt-5" dangerouslySetInnerHTML={{ __html: html }} />

        <div className="mt-8 flex flex-col gap-4 border-t pt-5">
          <LessonNote id={l.id} label={bn ? "আমার নোট" : "My notes"} placeholder={bn ? "এই পাঠ সম্পর্কে নিজের নোট লিখে রাখো…" : "Write your own notes for this lesson…"} savedLabel={bn ? "সংরক্ষিত" : "Saved"} />
          {quizQs.length > 0 && (
            <LessonQuiz lessonId={l.id} questions={quizQs} passPct={PASS_PCT} nextLesson={next ? { href: href(next), title: next.title } : null} labels={bn
              ? { title: "পাঠ-শেষের কুইজ", intro: `এই টপিকের ${quizQs.length}টি প্রশ্ন। ${PASS_PCT}% বা বেশি পেলে পাঠ সম্পন্ন হবে।`, start: "কুইজ শুরু করো", correct: "সঠিক ✓", wrong: "ভুল ✗", answer: "সঠিক উত্তর", next: "পরের প্রশ্ন", finish: "শেষ করো", result: "ফল", passed: "পাস! পাঠটি সম্পন্ন হিসেবে চিহ্নিত হলো।", notYet: "এখনো হয়নি — পাঠটি আবার পড়ে চেষ্টা করো।", retry: "আবার চেষ্টা করো", best: "সেরা ফল", wellDone: "সঠিক", review: "যেগুলো ভুল হয়েছে — আবার দেখো", none: "সব ঠিক! দারুণ।", tip: "পাঠের ‘সমাধানের কৌশল’ অংশটি আবার পড়ো", nextTarget: "পরের লক্ষ্য", yourAnswer: "তোমার উত্তর", saved: "ভুলগুলো পরে পুনরাবৃত্তির জন্য সংরক্ষিত" }
              : { title: "End-of-lesson quiz", intro: `${quizQs.length} questions from this topic. Score ${PASS_PCT}%+ to complete the lesson.`, start: "Start quiz", correct: "Correct ✓", wrong: "Wrong ✗", answer: "Correct answer", next: "Next", finish: "Finish", result: "Result", passed: "Passed! Lesson marked complete.", notYet: "Not yet — re-read the lesson and try again.", retry: "Try again", best: "Best", wellDone: "Correct", review: "Missed — review these", none: "All correct! Great.", tip: "Re-read the lesson section ‘How to solve’", nextTarget: "Next target", yourAnswer: "Your answer", saved: "misses saved for later review" }} />
          )}
          {topic && qCount > 0 && (
            <Link href={`/practice/${topic.subject.slug}/${topic.slug}`} className="flex items-center justify-between rounded-xl border bg-surface p-4 hover:bg-surface2">
              <span><span className="block font-semibold">{bn ? "দ্রুত যাচাই" : "Quick check"}</span><span className="text-sm text-muted">{bn ? `এই টপিকের ${qCount}টি প্রশ্ন অনুশীলন করো` : `Practise ${qCount} questions on this topic`}</span></span>
              <span aria-hidden>→</span>
            </Link>
          )}
          <CompleteButton id={l.id} nextHref={next ? href(next) : null}
            labels={bn ? { done: "সম্পন্ন", mark: "সম্পন্ন চিহ্নিত করো", markNext: "সম্পন্ন করে পরেরটিতে যাও", undo: "বাতিল" } : { done: "Completed", mark: "Mark complete", markNext: "Mark complete & continue", undo: "undo" }} />
          <div className="flex justify-between gap-3 text-sm">
            {prev ? <Link href={href(prev)} className="rounded-lg border px-3 py-2 hover:bg-surface2">← {prev.title}</Link> : <span />}
            {next ? <Link href={href(next)} className="rounded-lg border px-3 py-2 text-right hover:bg-surface2">{next.title} →</Link> : <span />}
          </div>
        </div>
      </article>
    </div>
  );
}
