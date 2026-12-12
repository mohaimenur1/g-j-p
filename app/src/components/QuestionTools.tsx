"use client";

import { useState } from "react";

export type ToolLabels = { bookmark: string; bookmarked: string; report: string; reportPrompt: string; reportSent: string };

export default function QuestionTools({
  questionId, bookmarked: initial, labels,
}: { questionId: string; bookmarked: boolean; labels: ToolLabels }) {
  const [marked, setMarked] = useState(initial);
  const [sent, setSent] = useState(false);

  async function toggle() {
    const r = await fetch("/api/bookmarks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ questionId }) });
    if (r.ok) setMarked((await r.json()).bookmarked);
  }
  async function report() {
    const message = window.prompt(labels.reportPrompt);
    if (!message?.trim()) return;
    const r = await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ questionId, message }) });
    if (r.ok) setSent(true);
  }
  return (
    <div className="mt-3 flex gap-2 text-xs">
      <button onClick={toggle} className={`rounded-full border px-4 py-2 ${marked ? "border-warn bg-warn-soft" : "bg-surface"}`}>
        {marked ? "★" : "☆"} {marked ? labels.bookmarked : labels.bookmark}
      </button>
      <button onClick={report} disabled={sent} className="rounded-full border bg-surface px-4 py-2 disabled:text-brand-ink">
        {sent ? labels.reportSent : `⚠ ${labels.report}`}
      </button>
    </div>
  );
}
