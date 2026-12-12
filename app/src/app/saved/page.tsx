import { db } from "@/lib/db";
import { getLang, tr } from "@/lib/i18n";
import { removeBookmark, resolveReport } from "./actions";

export const dynamic = "force-dynamic";
const LETTERS = ["A", "B", "C", "D"];

export default async function Saved() {
  const lang = await getLang();
  const [bookmarks, reports] = await Promise.all([
    db.bookmark.findMany({ orderBy: { createdAt: "desc" }, include: { question: true } }),
    db.questionReport.findMany({ where: { resolved: false }, orderBy: { createdAt: "desc" }, include: { question: true } }),
  ]);
  const Q = ({ q }: { q: (typeof bookmarks)[number]["question"] }) => (
    <>
      <div className="font-medium">{q.text}</div>
      <div className="mt-2 grid gap-1 text-sm">
        {[q.optionA, q.optionB, q.optionC, q.optionD].map((o, i) => (
          <div key={i} className={i === q.correct ? "font-semibold text-brand-ink" : "text-muted"}>{LETTERS[i]}. {o}</div>
        ))}
      </div>
      {q.explanation && <div className="mt-2 text-sm text-muted"><b>{tr("explanation", lang)}:</b> {q.explanation}</div>}
    </>
  );

  return (
    <div>
      <h1 className="text-3xl font-bold">{tr("saved", lang)}</h1>

      <h2 className="mt-6 text-xl font-semibold">★ {tr("bookmarks", lang)}</h2>
      <div className="mt-3 grid gap-3">
        {bookmarks.length === 0 && <div className="text-muted">{tr("nothingSaved", lang)}</div>}
        {bookmarks.map((b) => (
          <div key={b.id} className="rounded-xl border bg-surface p-5">
            <Q q={b.question} />
            <form action={removeBookmark.bind(null, b.questionId)} className="mt-3">
              <button className="rounded-full border px-4 py-2 text-xs">{tr("remove", lang)}</button>
            </form>
          </div>
        ))}
      </div>

      <h2 className="mt-8 text-xl font-semibold">⚠ {tr("reports", lang)}</h2>
      <div className="mt-3 grid gap-3">
        {reports.length === 0 && <div className="text-muted">{tr("nothingSaved", lang)}</div>}
        {reports.map((r) => (
          <div key={r.id} className="rounded-xl border border-warn bg-surface p-5">
            <div className="mb-3 rounded bg-warn-soft p-2 text-sm">“{r.message}”</div>
            <Q q={r.question} />
            <form action={resolveReport.bind(null, r.id)} className="mt-3">
              <button className="rounded-full border px-4 py-2 text-xs">{tr("resolve", lang)}</button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
