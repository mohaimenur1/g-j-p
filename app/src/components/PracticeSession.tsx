"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import QuestionTools, { type ToolLabels } from "./QuestionTools";

export type PQ = { id: string; text: string; options: string[]; correct: number; explanation: string | null; bookmarked: boolean };

type Labels = ToolLabels & {
  correct: string; wrong: string; rightAnswer: string; explanation: string;
  next: string; finish: string; question: string; of: string;
  yourScore: string; tryAgain: string; backToTopics: string; viewReview: string;
};

const LETTERS = ["A", "B", "C", "D"];
const BN = "০১২৩৪৫৬৭৮৯";

export default function PracticeSession({
  questions, labels, lang, backHref, title,
}: { questions: PQ[]; labels: Labels; lang: "bn" | "en"; backHref: string; title: string }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [resultId, setResultId] = useState<string | null>(null);
  const answers = useRef<Record<string, number | null>>({});
  const started = useRef(Date.now());
  const n = (x: number) => (lang === "bn" ? String(x).replace(/\d/g, (d) => BN[+d]) : String(x));

  async function finish() {
    setDone(true);
    try {
      const r = await fetch("/api/practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${lang === "bn" ? "অনুশীলন" : "Practice"}: ${title}`,
          seconds: (Date.now() - started.current) / 1000,
          answers: questions.map((q) => ({ questionId: q.id, selected: answers.current[q.id] ?? null })),
        }),
      });
      if (r.ok) setResultId((await r.json()).id);
    } catch { /* saving is best-effort */ }
  }

  if (done) {
    return (
      <div className="rounded-xl border bg-surface p-8 text-center">
        <div className="text-sm text-muted">{labels.yourScore}</div>
        <div className="mt-2 text-5xl font-bold text-brand-ink">{n(score)} / {n(questions.length)}</div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => { setI(0); setPicked(null); setScore(0); setDone(false); setResultId(null); answers.current = {}; started.current = Date.now(); }}
            className="rounded-lg bg-brand px-4 py-2 text-on-brand hover:bg-brand-strong"
          >{labels.tryAgain}</button>
          {resultId && <Link href={`/result/${resultId}`} className="rounded-lg border px-4 py-2 hover:bg-surface2">{labels.viewReview}</Link>}
          <Link href={backHref} className="rounded-lg border px-4 py-2 hover:bg-surface2">{labels.backToTopics}</Link>
        </div>
      </div>
    );
  }

  const q = questions[i];
  const answered = picked !== null;

  function choose(idx: number) {
    if (answered) return;
    setPicked(idx);
    answers.current[q.id] = idx;
    if (idx === q.correct) setScore((s) => s + 1);
  }
  function next() {
    if (i + 1 >= questions.length) { finish(); return; }
    setI(i + 1);
    setPicked(null);
  }

  return (
    <div>
      <div className="mb-2 flex justify-between text-sm text-muted">
        <span>{labels.question} {n(i + 1)} {labels.of} {n(questions.length)}</span>
        <span>{labels.yourScore}: {n(score)}</span>
      </div>
      <div className="mb-4 h-2 overflow-hidden rounded-full bg-line">
        <div className="h-full bg-ok" style={{ width: `${(i / questions.length) * 100}%` }} />
      </div>
      <div className="rounded-xl border bg-surface p-6">
        <div className="text-lg font-medium">{q.text}</div>
        <div className="mt-5 grid gap-3">
          {q.options.map((o, idx) => {
            let cls = "border-line-strong hover:border-brand";
            if (answered) {
              if (idx === q.correct) cls = "border-brand bg-brand-soft";
              else if (idx === picked) cls = "border-bad bg-bad-soft";
              else cls = "border-line opacity-60";
            }
            return (
              <button key={idx} onClick={() => choose(idx)} disabled={answered}
                className={`flex items-center gap-3 rounded-lg border-2 px-4 py-3 text-left transition ${cls}`}>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface2 text-sm font-semibold">{LETTERS[idx]}</span>
                {o}
              </button>
            );
          })}
        </div>
        {answered && (
          <div className="mt-5 rounded-lg bg-bg p-4 text-sm">
            <div className={`font-semibold ${picked === q.correct ? "text-brand-ink" : "text-bad"}`}>
              {picked === q.correct ? labels.correct : labels.wrong}
            </div>
            {picked !== q.correct && <div className="mt-1">{labels.rightAnswer}: <b>{LETTERS[q.correct]}. {q.options[q.correct]}</b></div>}
            {q.explanation && <div className="mt-2 text-muted"><b>{labels.explanation}:</b> {q.explanation}</div>}
          </div>
        )}
        <QuestionTools key={q.id} questionId={q.id} bookmarked={q.bookmarked} labels={labels} />
      </div>
      {answered && (
        <button onClick={next} className="mt-4 rounded-lg bg-brand px-6 py-2 font-medium text-on-brand hover:bg-brand-strong">
          {i + 1 >= questions.length ? labels.finish : labels.next}
        </button>
      )}
    </div>
  );
}
