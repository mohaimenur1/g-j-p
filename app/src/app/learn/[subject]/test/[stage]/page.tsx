import { notFound } from "next/navigation";
import { getLang } from "@/lib/i18n";
import { PASS_PCT, STAGES, SUBJECTS, loadLessons, stageIndex } from "@/lib/learn";
import LearnTest from "@/components/LearnTest";
import { testLabels } from "@/lib/testLabels";

export const dynamic = "force-dynamic";

export default async function StageTest({ params }: { params: Promise<{ subject: string; stage: string }> }) {
  const bn = (await getLang()) === "bn";
  const { subject, stage } = await params;
  const n = Number(stage);
  const list = loadLessons().filter((l) => l.subject === subject);
  const s = SUBJECTS[subject];
  if (!s || !(n >= 1 && n <= 3) || list.length === 0) notFound();
  const ids = list.filter((_, i) => stageIndex(i, list.length) === n - 1).map((l) => l.id);
  const st = STAGES[n - 1];
  const count = 15;
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-2xl font-bold">{bn ? s.bn : s.en}</h1>
      <LearnTest mode="stage" subject={subject} stage={n} lessonIds={ids} count={count} passPct={PASS_PCT}
        title={`${bn ? "ধাপ-পরীক্ষা" : "Stage test"} — ${bn ? st.bn : st.en}`}
        intro={bn ? `${ids.length}টি পাঠের টপিক থেকে ${count}টি প্রশ্ন, ${count * 45 / 60} মিনিট। উত্তর জমা দেওয়ার আগে সঠিক উত্তর দেখানো হবে না। ${PASS_PCT}% বা বেশি পেলে ধাপটি পাস।` : `${count} questions from the topics of ${ids.length} lessons, ${count * 45 / 60} minutes. Answers are shown only after you submit. Score ${PASS_PCT}%+ to pass the stage.`}
        backHref={`/learn/${subject}`} labels={testLabels(bn)} />
    </div>
  );
}
