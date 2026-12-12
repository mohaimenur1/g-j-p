import Link from "next/link";
import { db } from "@/lib/db";
import { getLang, nm, num, tr } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function PracticeIndex() {
  const lang = await getLang();
  const subjects = await db.subject.findMany({
    include: { topics: { include: { _count: { select: { questions: true } } } } },
    orderBy: { slug: "asc" },
  });
  return (
    <div>
      <h1 className="text-3xl font-bold">{tr("allSubjects", lang)}</h1>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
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
