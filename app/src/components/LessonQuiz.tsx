"use client";

import Link from "next/link";
import { useState } from "react";
import { saveQuiz, setDone, useQuizScores } from "./LessonProgress";

export type QuizQ = { id: string; text: string; options: string[]; correct: number; explanation: string | null };
type L = {
  title: string; intro: string; start: string; correct: string; wrong: string; answer: string; next: string; finish: string;
  result: string; passed: string; notYet: string; retry: string; best: string;
  wellDone: string; review: string; none: string; tip: string; nextTarget: string; yourAnswer: string; saved: string;
};

const MKEY = "learn-missed";
/** wrong answers are kept (for the later review queue): id -> question + lesson */
export function rememberMissed(lessonId: string, missed: QuizQ[], fixed: QuizQ[]) {
  try {
    const cur = JSON.parse(localStorage.getItem(MKEY) ?? "{}");
    for (const q of missed) cur[q.id] = { ...q, lessonId, at: Date.now() };
    for (const q of fixed) delete cur[q.id];
    localStorage.setItem(MKEY, JSON.stringify(cur));
  } catch {}
}
const LETTERS = ["A", "B", "C", "D"];

/** In-lesson check: answer N questions from this topic; >= pass% marks the lesson complete (mastered). */
export default function LessonQuiz({ lessonId, questions, passPct, labels, nextLesson }: { lessonId: string; questions: QuizQ[]; passPct: number; labels: L; nextLesson?: { href: string; title: string } | null }) {
  const best = useQuizScores()[lessonId];
  const [run, setRun] = useState(0); // 0 = not started, else attempt number
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const [qs, setQs] = useState(questions);

  function start() {
    setQs([...questions].sort(() => Math.random() - 0.5));
    setRun((r) => r + 1); setI(0); setPicked(null); setScore(0); setAnswers([]); setFinished(false);
  }
  function pick(idx: number) {
    if (picked !== null) return;
    setPicked(idx);
    setAnswers((a) => [...a, idx]);
    if (idx === qs[i].correct) setScore((s) => s + 1);
  }
  function next() {
    if (i + 1 < qs.length) { setI(i + 1); setPicked(null); return; }
    const pct = Math.round((score / qs.length) * 100);
    saveQuiz(lessonId, pct);
    rememberMissed(lessonId, qs.filter((q, k) => answers[k] !== q.correct), qs.filter((q, k) => answers[k] === q.correct));
    if (pct >= passPct) setDone(lessonId, true);
    setFinished(true);
  }

  const box = "rounded-xl border bg-surface p-4";
  if (run === 0) {
    return (
      <div className={box}>
        <div className="font-semibold">{labels.title}</div>
        <p className="mt-1 text-sm text-muted">{labels.intro}{best !== undefined ? ` ${labels.best}: ${best}%` : ""}</p>
        <button onClick={start} className="mt-3 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-on-brand hover:bg-brand-strong">{labels.start}</button>
      </div>
    );
  }
  if (finished) {
    const pct = Math.round((score / qs.length) * 100);
    const ok = pct >= passPct;
    const missed = qs.map((q, k) => ({ q, a: answers[k] })).filter((x) => x.a !== x.q.correct);
    return (
      <div className={box}>
        <div className="font-semibold">{labels.result}: {score}/{qs.length} ({pct}%)</div>
        <p className={`mt-1 text-sm ${ok ? "text-ok" : "text-bad"}`}>{ok ? labels.passed : labels.notYet}</p>
        <p className="mt-2 text-sm">✅ {labels.wellDone}: {score}/{qs.length}</p>
        {missed.length === 0 ? (
          <p className="mt-1 text-sm text-muted">{labels.none}</p>
        ) : (
          <div className="mt-3">
            <div className="text-sm font-semibold">{labels.review} ({missed.length})</div>
            <ul className="mt-2 grid gap-2">
              {missed.map(({ q, a }) => (
                <li key={q.id} className="rounded-lg border bg-surface2 p-3 text-sm">
                  <div className="font-medium">{q.text}</div>
                  <div className="mt-1 text-bad">{labels.yourAnswer}: {LETTERS[a]}. {q.options[a]}</div>
                  <div className="text-ok">{labels.answer}: <b>{LETTERS[q.correct]}. {q.options[q.correct]}</b></div>
                  {q.explanation && <div className="mt-1 text-muted">{q.explanation}</div>}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted">{labels.tip} · {labels.saved}</p>
          </div>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={start} className="rounded-lg border px-4 py-2 text-sm hover:bg-surface2">{labels.retry}</button>
          {ok && nextLesson && <Link href={nextLesson.href} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-on-brand hover:bg-brand-strong">{labels.nextTarget}: {nextLesson.title} →</Link>}
        </div>
      </div>
    );
  }
  const q = qs[i];
  return (
    <div className={box}>
      <div className="text-xs text-muted">{i + 1} / {qs.length}</div>
      <div className="mt-1 font-medium">{q.text}</div>
      <div className="mt-3 grid gap-2">
        {q.options.map((o, idx) => {
          let cls = "hover:bg-surface2";
          if (picked !== null) {
            if (idx === q.correct) cls = "border-brand bg-brand-soft";
            else if (idx === picked) cls = "border-danger bg-bad-soft";
            else cls = "opacity-60";
          }
          return (
            <button key={idx} onClick={() => pick(idx)} disabled={picked !== null} className={`rounded-lg border px-3 py-2 text-left text-sm ${cls}`}>
              <b>{LETTERS[idx]}.</b> {o}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="mt-3 text-sm">
          <div className={`font-semibold ${picked === q.correct ? "text-brand-ink" : "text-bad"}`}>{picked === q.correct ? labels.correct : labels.wrong}</div>
          {picked !== q.correct && <div className="mt-1">{labels.answer}: <b>{LETTERS[q.correct]}. {q.options[q.correct]}</b></div>}
          {q.explanation && <p className="mt-1 text-muted">{q.explanation}</p>}
          <button onClick={next} className="mt-3 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-on-brand hover:bg-brand-strong">{i + 1 < qs.length ? labels.next : labels.finish}</button>
        </div>
      )}
    </div>
  );
}
