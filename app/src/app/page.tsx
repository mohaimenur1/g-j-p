import Link from "next/link";
import { db } from "@/lib/db";
import { getLang, nm, num, tr } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const ICONS: Record<string, React.ReactNode> = {
  bcs: <path d="M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-7 10 7" />,
  bank: <path d="M3 10h18M5 10v9M19 10v9M9 10v9M15 10v9M3 19h18M12 3l9 5H3l9-5z" />,
  ntrca: <path d="M2 9l10-5 10 5-10 5L2 9zM6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5M22 9v6" />,
  grade: <path d="M9 3h6l1 2h3v16H5V5h3l1-2zM9 12h6M9 16h4" />,
};

export default async function Home() {
  const lang = await getLang();
  const order = ["bcs", "bank", "ntrca", "grade"];
  const families = await db.examFamily.findMany({
    include: { examTypes: { include: { blueprint: { select: { subjectId: true } } } } },
  });
  families.sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));

  const perSubject = await db.question.groupBy({ by: ["topicId"], _count: true });
  const topics = await db.topic.findMany({ select: { id: true, subjectId: true } });
  const subjOf = new Map(topics.map((t) => [t.id, t.subjectId]));
  const bySubject = new Map<string, number>();
  for (const g of perSubject) bySubject.set(subjOf.get(g.topicId)!, (bySubject.get(subjOf.get(g.topicId)!) ?? 0) + g._count);
  const total = [...bySubject.values()].reduce((a, b) => a + b, 0);

  return (
    <div>
      <section className="rounded-2xl border bg-surface p-6 md:p-8">
        <h1 className="text-2xl font-bold md:text-3xl">{tr("chooseExam", lang)}</h1>
        <p className="mt-2 max-w-xl text-muted">{tr("tagline", lang)}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/practice" className="rounded-xl bg-brand px-5 py-2.5 font-medium text-on-brand hover:bg-brand-strong">
            {tr("startPractice", lang)}
          </Link>
          <Link href="/dashboard" className="rounded-xl border border-line-strong px-5 py-2.5 font-medium hover:bg-surface2">
            {tr("dashboard", lang)}
          </Link>
        </div>
        <p className="mt-4 text-sm text-muted">{num(total, lang)} {tr("questions", lang)}</p>
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {families.map((f) => {
          const subjectIds = new Set(f.examTypes.flatMap((e) => e.blueprint.map((b) => b.subjectId)));
          const qCount = [...subjectIds].reduce((n, id) => n + (bySubject.get(id) ?? 0), 0);
          return (
            <Link
              key={f.id}
              href={`/exam/${f.slug}`}
              className="group flex items-start gap-4 rounded-2xl border bg-surface p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand hover:shadow-md"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-ink">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  {ICONS[f.slug]}
                </svg>
              </span>
              <span>
                <span className="block text-lg font-semibold">{nm(f, lang)}</span>
                <span className="mt-0.5 block text-sm text-muted">
                  {num(f.examTypes.length, lang)} {lang === "bn" ? "টি পরীক্ষা" : "exam(s)"} · {num(qCount, lang)} {tr("questions", lang)}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
