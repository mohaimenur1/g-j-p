"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Q = { id: string; text: string; options: string[]; selected: number | null; flagged: boolean };
type Labels = Record<
  "question" | "of" | "next" | "prev" | "clear" | "flag" | "unflag" | "submit" | "confirmSubmit" | "timeLeft" |
  "answered" | "flaggedLabel" | "unanswered" | "palette" | "saveError" | "cancel",
  string
>;

const BN = "০১২৩৪৫৬৭৮৯";
const LETTERS = ["A", "B", "C", "D"];

export default function ExamPlayer({
  attemptId, title, questions, remainingSec, labels, lang,
}: { attemptId: string; title: string; questions: Q[]; remainingSec: number; labels: Labels; lang: "bn" | "en" }) {
  const router = useRouter();
  const n = (x: number | string) => (lang === "bn" ? String(x).replace(/\d/g, (d) => BN[+d]) : String(x));

  const [cur, setCur] = useState(0);
  const [sel, setSel] = useState<(number | null)[]>(questions.map((q) => q.selected));
  const [flag, setFlag] = useState<boolean[]>(questions.map((q) => q.flagged));
  const [left, setLeft] = useState(remainingSec);
  const [saveErr, setSaveErr] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const submitting = useRef(false);
  const endAt = useRef(Date.now() + remainingSec * 1000);

  const submit = useCallback(async () => {
    if (submitting.current) return;
    submitting.current = true;
    try {
      await fetch(`/api/attempts/${attemptId}/submit`, { method: "POST" });
    } finally {
      router.replace(`/result/${attemptId}`);
    }
  }, [attemptId, router]);

  // Countdown (derived from a fixed end time so it can't drift or pause)
  useEffect(() => {
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((endAt.current - Date.now()) / 1000));
      setLeft(s);
      if (s <= 0) { clearInterval(t); submit(); }
    }, 500);
    return () => clearInterval(t);
  }, [submit]);

  async function save(i: number, selected: number | null, flagged: boolean) {
    try {
      const r = await fetch(`/api/attempts/${attemptId}/answer`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId: questions[i].id, selected, flagged }),
      });
      setSaveErr(!r.ok && r.status !== 409);
    } catch {
      setSaveErr(true);
    }
  }
  function choose(idx: number) {
    const v = sel[cur] === idx ? sel[cur] : idx;
    setSel((s) => s.map((x, k) => (k === cur ? v : x)));
    save(cur, v, flag[cur]);
  }
  function clear() {
    setSel((s) => s.map((x, k) => (k === cur ? null : x)));
    save(cur, null, flag[cur]);
  }
  function toggleFlag() {
    const f = !flag[cur];
    setFlag((s) => s.map((x, k) => (k === cur ? f : x)));
    save(cur, sel[cur], f);
  }

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const answeredCount = sel.filter((x) => x !== null).length;
  const flaggedCount = flag.filter(Boolean).length;
  const q = questions[cur];

  return (
    <div>
      <div className="sticky top-14 z-20 -mx-4 mb-4 flex items-center justify-between border-b bg-surface px-4 py-3">
        <div className="font-semibold">{title}</div>
        <div className={`rounded-lg px-3 py-1 font-mono text-lg font-bold ${left < 300 ? "bg-bad-soft text-bad" : "bg-brand-soft text-brand-ink"}`}>
          {labels.timeLeft}: {n(`${mm}:${ss}`)}
        </div>
      </div>
      {saveErr && <div className="mb-3 rounded bg-warn-soft px-3 py-2 text-sm text-warn">{labels.saveError}</div>}

      <div className="grid gap-6 md:grid-cols-[1fr_260px]">
        <div>
          <div className="rounded-xl border bg-surface p-6">
            <div className="mb-3 text-sm text-muted">{labels.question} {n(cur + 1)} {labels.of} {n(questions.length)}</div>
            <div className="text-lg font-medium">{q.text}</div>
            <div className="mt-5 grid gap-3">
              {q.options.map((o, idx) => (
                <button
                  key={idx}
                  onClick={() => choose(idx)}
                  className={`flex items-center gap-3 rounded-lg border-2 px-4 py-3 text-left transition ${
                    sel[cur] === idx ? "border-brand bg-brand-soft" : "border-line-strong hover:border-brand"
                  }`}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface2 text-sm font-semibold">{LETTERS[idx]}</span>
                  {o}
                </button>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-2 text-sm">
              <button onClick={clear} disabled={sel[cur] === null} className="rounded-lg border px-4 py-2.5 disabled:opacity-40">{labels.clear}</button>
              <button onClick={toggleFlag} className={`rounded-lg border px-4 py-2.5 ${flag[cur] ? "border-warn bg-warn-soft" : ""}`}>
                🚩 {flag[cur] ? labels.unflag : labels.flag}
              </button>
            </div>
          </div>
          <div className="mt-4 flex justify-between">
            <button onClick={() => setCur((c) => Math.max(0, c - 1))} disabled={cur === 0} className="rounded-lg border bg-surface px-5 py-2 disabled:opacity-40">← {labels.prev}</button>
            <button onClick={() => setCur((c) => Math.min(questions.length - 1, c + 1))} disabled={cur === questions.length - 1} className="rounded-lg bg-brand px-5 py-2 text-on-brand disabled:opacity-40">{labels.next} →</button>
          </div>
        </div>

        {paletteOpen && <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setPaletteOpen(false)} />}
        <aside className={`rounded-xl border bg-surface p-4 md:sticky md:top-32 md:z-auto md:block md:max-h-none md:self-start md:overflow-visible md:shadow-none ${paletteOpen ? "fixed inset-x-0 bottom-0 z-40 max-h-[75vh] overflow-y-auto rounded-b-none shadow-2xl md:inset-x-auto md:bottom-auto" : "hidden"}`}>
          <div className="mb-2 flex items-center justify-between text-sm font-semibold">{labels.palette}<button onClick={() => setPaletteOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-full border text-lg md:hidden" aria-label="Close">×</button></div>
          <div className="grid grid-cols-6 gap-1.5 md:grid-cols-5">
            {questions.map((_, i) => {
              const base = flag[i] ? "bg-warn-solid text-on-brand" : sel[i] !== null ? "bg-ok text-on-brand" : "bg-surface2";
              return (
                <button key={i} onClick={() => { setCur(i); setPaletteOpen(false); }} className={`h-10 rounded text-sm font-medium ${base} ${i === cur ? "ring-2 ring-fg" : ""}`}>
                  {n(i + 1)}
                </button>
              );
            })}
          </div>
          <div className="mt-3 space-y-1 text-xs text-muted">
            <div><span className="mr-1 inline-block h-3 w-3 rounded bg-ok" />{labels.answered}: {n(answeredCount)}</div>
            <div><span className="mr-1 inline-block h-3 w-3 rounded bg-warn-solid" />{labels.flaggedLabel}: {n(flaggedCount)}</div>
            <div><span className="mr-1 inline-block h-3 w-3 rounded bg-line" />{labels.unanswered}: {n(questions.length - answeredCount)}</div>
          </div>
          <button onClick={() => setConfirm(true)} className="mt-4 w-full rounded-lg bg-danger py-2 font-medium text-on-brand hover:opacity-90">{labels.submit}</button>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t bg-surface/95 px-4 py-3 backdrop-blur md:hidden">
        <button onClick={() => setPaletteOpen(true)} className="flex-1 rounded-xl border border-line-strong py-2.5 text-sm font-medium">
          {labels.palette} · {n(answeredCount)}/{n(questions.length)}
        </button>
        <button onClick={() => setConfirm(true)} className="rounded-xl bg-danger px-6 py-2.5 text-sm font-medium text-on-brand">{labels.submit}</button>
      </div>

      {confirm && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-xl bg-surface p-6">
            <p>{labels.confirmSubmit}</p>
            <p className="mt-2 text-sm text-muted">{labels.answered}: {n(answeredCount)} / {n(questions.length)}</p>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setConfirm(false)} className="rounded-lg border px-4 py-2">{labels.cancel}</button>
              <button onClick={submit} className="rounded-lg bg-danger px-4 py-2 text-on-brand">{labels.submit}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
