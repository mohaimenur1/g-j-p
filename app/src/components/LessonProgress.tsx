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
function setDone(id: string, on: boolean) {
  const cur = new Set(read());
  if (on) cur.add(id); else cur.delete(id);
  localStorage.setItem(KEY, JSON.stringify([...cur]));
  listeners.forEach((f) => f());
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
  return (
    <ol className="divide-y divide-line">
      {items.map((it, i) => {
        const d = done.has(it.id);
        const cur = it.id === currentId;
        return (
          <li key={it.id}>
            <Link href={it.href} className={`flex items-start gap-3 px-3 py-2.5 text-sm hover:bg-surface2 ${cur ? "bg-brand-soft" : ""}`}>
              <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] ${d ? "border-ok bg-ok text-on-brand" : "text-muted"}`}>{d ? "✓" : i + 1}</span>
              <span className="flex-1"><span className={cur ? "font-semibold text-brand-ink" : ""}>{it.title}</span><span className="block text-xs text-muted">{it.minutes} {minLabel}</span></span>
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
