import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { startMock } from "@/app/actions";
import { getLang, nm, num, tr } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function FamilyPage({ params }: { params: Promise<{ family: string }> }) {
  const { family } = await params;
  const lang = await getLang();
  const fam = await db.examFamily.findUnique({
    where: { slug: family },
    include: {
      examTypes: { include: { blueprint: { include: { subject: true } } } },
    },
  });
  if (!fam) notFound();

  // Subjects used by this family's exams, with question counts
  const subjectIds = [...new Set(fam.examTypes.flatMap((e) => e.blueprint.map((b) => b.subjectId)))];
  const subjects = await db.subject.findMany({
    where: { id: { in: subjectIds } },
    include: { topics: { include: { _count: { select: { questions: true } } } } },
  });

  return (
    <div>
      <Link href="/" className="text-sm text-brand-ink">{tr("back", lang)}</Link>
      <h1 className="mt-2 text-3xl font-bold">{nm(fam, lang)}</h1>

      <h2 className="mt-8 text-xl font-semibold">{tr("examPatterns", lang)}</h2>
      <div className="mt-3 grid gap-4">
        {fam.examTypes.map((e) => (
          <div key={e.id} className="rounded-xl border bg-surface p-5">
            <div className="text-lg font-semibold">{nm(e, lang)}</div>
            <div className="mt-1 text-sm text-muted">
              {num(e.durationMin, lang)} {tr("minutes", lang)} · {num(e.totalMarks, lang)} {tr("marks", lang)} ·{" "}
              {tr("negative", lang)}: {num(e.negativeMark, lang)} {tr("perWrong", lang)}
            </div>
            <div className="mt-3 text-sm font-medium text-muted">{tr("blueprint", lang)}</div>
            <div className="mt-1 flex flex-wrap gap-2">
              {e.blueprint.map((b) => (
                <span key={b.id} className="rounded-full bg-brand-soft px-3 py-1 text-xs text-brand-ink">
                  {nm(b.subject, lang)}: {num(b.count, lang)}
                </span>
              ))}
            </div>
            <form action={startMock.bind(null, e.id)} className="mt-4">
              <button className="rounded-lg bg-brand px-5 py-2 font-medium text-on-brand hover:bg-brand-strong">{tr("startMock", lang)}</button>
            </form>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-xl font-semibold">{tr("subjects", lang)}</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {subjects.map((s) => {
          const total = s.topics.reduce((n, t) => n + t._count.questions, 0);
          return (
            <Link key={s.id} href={`/practice/${s.slug}`} className="rounded-xl border bg-surface p-4 hover:border-brand">
              <div className="font-medium">{nm(s, lang)}</div>
              <div className="text-sm text-muted">
                {num(s.topics.length, lang)} {tr("topics", lang)} · {num(total, lang)} {tr("questions", lang)}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
