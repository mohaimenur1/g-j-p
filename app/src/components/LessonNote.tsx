"use client";

import { useEffect, useRef, useState } from "react";

/** Personal note for one lesson, saved in this browser (localStorage). */
export default function LessonNote({ id, label, placeholder, savedLabel }: { id: string; label: string; placeholder: string; savedLabel: string }) {
  const key = `learn-note:${id}`;
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try { setText(localStorage.getItem(key) ?? ""); } catch {}
    setSaved(false);
  }, [key]);

  function change(v: string) {
    setText(v);
    setSaved(false);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      try { v.trim() ? localStorage.setItem(key, v) : localStorage.removeItem(key); setSaved(true); } catch {}
    }, 500);
  }

  return (
    <div className="rounded-xl border bg-surface p-4">
      <div className="flex items-center justify-between">
        <label htmlFor="lesson-note" className="font-semibold">{label}</label>
        {saved && <span className="text-xs text-ok">✓ {savedLabel}</span>}
      </div>
      <textarea
        id="lesson-note"
        value={text}
        onChange={(e) => change(e.target.value)}
        placeholder={placeholder}
        rows={4}
        className="mt-2 w-full rounded-lg border bg-bg p-3 text-sm"
      />
    </div>
  );
}
