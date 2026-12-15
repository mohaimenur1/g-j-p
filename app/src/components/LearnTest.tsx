"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { buildTest, type TestQ } from "@/app/learn/actions";
import { rememberMissed } from "./LessonQuiz";
import { saveStagePass } from "./LessonProgress";

type L = {
  start: string; loading: string; empty: string; time: string; question: string; prev: string; next: string; submit: string;
  result: string; passed: string; notYet: string; review: string; yourAnswer: string; answer: string; skipped: string; retry: string; back: string; answered: string;
};
const LETTERS = ["A", "B", "C", "D"];
const SECS_PER_Q = 45;

function recentDoneIds(weekly: boolean): string[] {
  try {
    const done: string[] = JSON.parse(localStorage.getItem("learn-done") ?? "[]");
    if (!weekly) return done;
    const at: Record<string, number> = JSON.parse(localStorage.getItem("learn-done-at") ?? "{}");
    const week = Date.now() - 7 * 864e5;
    const recent = done.filter((id) => (at[id] ?? 0) >= week);
    return recent.length ? recent : done;
  } catch { return []; }
}

/** Timed test (no feedback until submit). mode 'stage': fixed lessons; 'weekly': lessons you completed lately. */
export default function LearnTest({ mode, subject, stage, lessonIds, count, passPct, title, intro, backHref, labels }: {
  mode: "stage" | "weekly"; subject?: string; stage?: number; lessonIds?: string[]; count: number; passPct: number;
  title: string; intro: string; backHref: string; labels: L;
}) {
  const [phase, setPhase] = useState<"idle" | "loading" | "empty" | "run" | "done">("idle");
  const [qs, setQs] = useState<TestQ[]>([]);
  const [ans, setAns] = useState<(number | null)[]>([]);
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(0);
  const doneRef = useRef(false);

  async function start() {
    setPhase("loading");
    const ids = mode === "stage" ? (lessonIds ?? []) : recentDoneIds(true);
    const list = ids.length ? await buildTest(ids, count) : [];
    if (!list.length) { setPhase("empty"); return; }
    doneRef.current = false;
    setQs(list); setAns(list.map(() => null)); setI(0); setLeft(list.length * SECS_PER_Q); setPhase("run");
  }

  function submit() {
    if (doneRef.current) return;
    doneRef.current = true;
    const correct = qs.filter((q, k) => ans[k] === q.correct).length;
    const pct = Math.round((correct / qs.length) * 100);
    rememberMissed(`${mode}:${subject ?? "all"}`, qs.filter((q, k) => ans[k] !== q.correct), qs.filter((q, k) => ans[k] === q.correct));
    if (mode === "stage" && subject && stage && pct >= passPct) saveStagePass(subject, stage, pct);
    setPhase("done");
  }

  useEffect(() => {
    if (phase !== "run") return;
    const t = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => { if (phase === "run" && left <= 0) submit(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [left, phase]);

  const box = "rounded-xl border bg-surface p-4";
  if (phase === "idle" || phase === "loading" || phase === "empty") {
    return (
      <div className={box}>
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted">{intro}</p>
        {phase === "empty" && <p className="mt-2 text-sm text-bad">{labels.empty}</p>}
        <div className="mt-3 flex gap-2">
          <button onClick={start} disabled={phase === "loading"} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-on-brand hover:bg-brand-strong disabled:opacity-60">{phase === "loading" ? labels.loading : labels.start}</button>
          <Link href={backHref} className="rounded-lg border px-4 py-2 text-sm hover:bg-surface2">{labels.back}</Link>
        </div>
      </div>
    );
  }
  if (phase === "done") {
    const correct = qs.filter((q, k) => ans[k] === q.correct).length;
    const pct = Math.round((correct / qs.length) * 100);
    const ok = pct >= passPct;
    return (
      <div className={box}>
        <div className="text-lg font-semibold">{labels.result}: {correct}/{qs.length} ({pct}%)</div>
        <p className={`mt-1 text-sm ${ok ? "text-ok" : "text-bad"}`}>{ok ? labels.passed : labels.notYet}</p>
        <div className="mt-4 text-sm font-semibold">{labels.review}</div>
        <ul className="mt-2 grid gap-2">
          {qs.map((q, k) => {
            const a = ans[k];
            if (a === q.correct) return null;
            return (
              <li key={q.id} className="rounded-lg border bg-surface2 p-3 text-sm">
                <div className="font-medium">{q.text}</div>
                <div className="mt-1 text-bad">{labels.yourAnswer}: {a === null ? labels.skipped : `${LETTERS[a]}. ${q.options[a]}`}</div>
                <div className="text-ok">{labels.answer}: <b>{LETTERS[q.correct]}. {q.options[q.correct]}</b></div>
                {q.explanation && <div className="mt-1 text-muted">{q.explanation}</div>}
              </li>
            );
          })}
        </ul>
        <div className="mt-4 flex gap-2">
          <button onClick={() => setPhase("idle")} className="rounded-lg border px-4 py-2 text-sm hover:bg-surface2">{labels.retry}</button>
          <Link href={backHref} className="rounded-lg border px-4 py-2 text-sm hover:bg-surface2">{labels.back}</Link>
        </div>
      </div>
    );
  }
  const q = qs[i];
  const mm = String(Math.floor(Math.max(0, left) / 60)).padStart(2, "0");
  const ss = String(Math.max(0, left) % 60).padStart(2, "0");
  const answered = ans.filter((a) => a !== null).length;
  return (
    <div className={box}>
      <div className="flex items-center justify-between text-sm text-muted">
        <span>{labels.question} {i + 1} / {qs.length} · {labels.answered} {answered}</span>
        <span className={left < 60 ? "font-semibold text-bad" : ""}>{labels.time} {mm}:{ss}</span>
      </div>
      <div className="mt-2 font-medium">{q.text}</div>
      <div className="mt-3 grid gap-2">
        {q.options.map((o, idx) => (
          <button key={idx} onClick={() => setAns((a) => a.map((x, k) => (k === i ? idx : x)))}
            className={`rounded-lg border px-3 py-2 text-left text-sm ${ans[i] === idx ? "border-brand bg-brand-soft" : "hover:bg-surface2"}`}>
            <b>{LETTERS[idx]}.</b> {o}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => setI(i - 1)} disabled={i === 0} className="rounded-lg border px-4 py-2 text-sm hover:bg-surface2 disabled:opacity-40">{labels.prev}</button>
        {i + 1 < qs.length
          ? <button onClick={() => setI(i + 1)} className="rounded-lg border px-4 py-2 text-sm hover:bg-surface2">{labels.next}</button>
          : null}
        <button onClick={submit} className="ml-auto rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-on-brand hover:bg-brand-strong">{labels.submit}</button>
      </div>
    </div>
  );
}
