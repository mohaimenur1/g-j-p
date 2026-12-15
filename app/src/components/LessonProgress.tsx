"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

const KEY = "learn-done";
const listeners = new Set<() => void>();

function read(): string[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; }
}
let cache = "[]";
function snapshot() { const s = localStorage.getItem(KEY) ?? "[]"; if (s !== cache) cache = s; return cache; }
function subscribe(cb: () => void) { listeners.add(cb); window.addEventListener("storage", cb); return () => { listeners.delete(cb); window.removeEventListener("storage", cb); }; }
function useDone(): Set<string> {
  const s = useSyncExternalStore(subscribe, snapshot, () => "[]");
  return new Set<string>(JSON.parse(s));
}
export function setDone(id: string, on: boolean) {
  const cur = new Set(read());
  if (on) cur.add(id); else cur.delete(id);
  if (on) { try { const at = JSON.parse(localStorage.getItem("learn-done-at") ?? "{}"); if (!at[id]) at[id] = Date.now(); localStorage.setItem("learn-done-at", JSON.stringify(at)); } catch {} }
  localStorage.setItem(KEY, JSON.stringify([...cur]));
  listeners.forEach((f) => f());
}

const QKEY = "learn-quiz";
function readQuiz(): Record<string, number> { try { return JSON.parse(localStorage.getItem(QKEY) ?? "{}"); } catch { return {}; } }
function quizSnap() { return localStorage.getItem(QKEY) ?? "{}"; }
export function useQuizScores(): Record<string, number> {
  const s = useSyncExternalStore(subscribe, quizSnap, () => "{}");
  return JSON.parse(s);
}
/** keeps the best score (percent) per lesson */
export function saveQuiz(id: string, pct: number) {
  const cur = readQuiz();
  if ((cur[id] ?? -1) < pct) cur[id] = pct;
  localStorage.setItem(QKEY, JSON.stringify(cur));
  listeners.forEach((f) => f());
}

const SKEY = "learn-stage-pass";
function stageSnap() { return localStorage.getItem(SKEY) ?? "{}"; }
export function useStagePass(): Record<string, number> {
  const s = useSyncExternalStore(subscribe, stageSnap, () => "{}");
  return JSON.parse(s);
}
export function saveStagePass(subject: string, stage: number, pct: number) {
  try {
    const cur = JSON.parse(localStorage.getItem(SKEY) ?? "{}");
    const k = subject + ":" + stage;
    if ((cur[k] ?? -1) < pct) cur[k] = pct;
    localStorage.setItem(SKEY, JSON.stringify(cur));
    listeners.forEach((f) => f());
  } catch {}
}

export type Item = { id: string; href: string; title: string; minutes: number };

/** Percent bar for a list of lessons */
export function ProgressBar({ ids, label }: { ids: string[]; label: string }) {
  const done = useDone();
  const n = ids.filter((i) => done.has(i)).length;
  const pct = ids.length ? Math.round((n / ids.length) * 100) : 0;
  return (
    <div className="mt-2 flex items-center gap-2 text-xs text-muted">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface2"><div className="h-full bg-brand" style={{ width: `${pct}%` }} /></div>
      <span>{label.replace("{n}", String(n)).replace("{t}", String(ids.length))}</span>
    </div>
  );
}

/** Lesson rows with check marks (used in course page and reader sidebar) */
export function LessonList({ items, currentId, minLabel }: { items: Item[]; currentId?: string; minLabel: string }) {
  const done = useDone();
  const scores = useQuizScores();
  return (
    <ol className="divide-y divide-line">
      {items.map((it, i) => {
        const d = done.has(it.id);
        const cur = it.id === currentId;
        return (
          <li key={it.id}>
            <Link href={it.href} className={`flex items-start gap-3 px-3 py-2.5 text-sm hover:bg-surface2 ${cur ? "bg-brand-soft" : ""}`}>
              <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] ${d ? "border-ok bg-ok text-on-brand" : "text-muted"}`}>{d ? "✓" : i + 1}</span>
              <span className="flex-1"><span className={cur ? "font-semibold text-brand-ink" : ""}>{it.title}</span><span className="block text-xs text-muted">{it.minutes} {minLabel}{scores[it.id] !== undefined ? ` · quiz ${scores[it.id]}%` : ""}</span></span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

export function CompleteButton({ id, nextHref, labels }: { id: string; nextHref: string | null; labels: { done: string; mark: string; markNext: string; undo: string } }) {
  const done = useDone();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDone = mounted && done.has(id);
  // remember where to continue
  useEffect(() => { try { localStorage.setItem("learn-last", id); } catch {} }, [id]);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {isDone ? (
        <button onClick={() => setDone(id, false)} className="rounded-lg border px-4 py-2.5 text-sm font-medium text-ok">✓ {labels.done} · <span className="text-muted underline">{labels.undo}</span></button>
      ) : (
        <button
          onClick={() => { setDone(id, true); if (nextHref) router.push(nextHref); }}
          className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-on-brand hover:bg-brand-strong"
        >{nextHref ? labels.markNext : labels.mark}</button>
      )}
    </div>
  );
}

/** "Continue where you left off" link */
export function ContinueLink({ items, label }: { items: Item[]; label: string }) {
  const [last, setLast] = useState<string | null>(null);
  useEffect(() => setLast(localStorage.getItem("learn-last")), []);
  const it = items.find((i) => i.id === last);
  if (!it) return null;
  return (
    <Link href={it.href} className="mt-4 flex items-center justify-between gap-3 rounded-xl border bg-brand-soft p-4 text-brand-ink">
      <span><span className="block text-xs">{label}</span><span className="font-semibold">{it.title}</span></span>
      <span aria-hidden>→</span>
    </Link>
  );
}

/** Where the learner is: current stage = first stage that still has unfinished lessons. */
export function StageCard({ stages, title, doneLabel, currentLabel, subject, testLabel, passedLabel }: { stages: { label: string; ids: string[] }[]; title: string; doneLabel: string; currentLabel: string; subject?: string; testLabel?: string; passedLabel?: string }) {
  const done = useDone();
  const passes = useStagePass();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const counts = stages.map((s) => s.ids.filter((i) => done.has(i)).length);
  let cur = stages.findIndex((s, i) => counts[i] < s.ids.length);
  if (cur < 0) cur = stages.length - 1;
  return (
    <div className="rounded-xl border bg-surface p-3">
      <div className="text-sm font-semibold">{title}</div>
      <div className="mt-2 grid gap-2">
        {stages.map((s, i) => {
          const pct = s.ids.length ? Math.round((counts[i] / s.ids.length) * 100) : 0;
          const isCur = mounted && i === cur && counts[i] < s.ids.length;
          return (
            <div key={s.label} className={`rounded-lg border p-2 ${isCur ? "border-brand bg-brand-soft" : ""}`}>
              <div className="flex items-center justify-between text-sm"><span className={isCur ? "font-semibold text-brand-ink" : ""}>{s.label}{isCur ? ` — ${currentLabel}` : ""}</span><span className="text-xs text-muted">{counts[i]}/{s.ids.length}{counts[i] === s.ids.length && s.ids.length ? ` ✓ ${doneLabel}` : ""}</span></div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface2"><div className="h-full bg-brand" style={{ width: `${pct}%` }} /></div>
              {subject && testLabel && (
                <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                  <span className={mounted && passes[subject + ":" + (i + 1)] !== undefined ? "font-semibold text-ok" : "text-muted"}>{mounted && passes[subject + ":" + (i + 1)] !== undefined ? `🏅 ${passedLabel} (${passes[subject + ":" + (i + 1)]}%)` : ""}</span>
                  <Link href={`/learn/${subject}/test/${i + 1}`} className="rounded-md border px-2 py-1 hover:bg-surface2">{testLabel}</Link>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
