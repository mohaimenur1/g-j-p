"use client";

import { useActionState } from "react";
import { importAction } from "@/app/import/actions";
import type { ImportReport } from "@/lib/importQuestions";

export default function ImportForm() {
  const [report, action, pending] = useActionState<ImportReport | null, FormData>(importAction, null);
  return (
    <div>
      <form action={action} className="rounded-xl border bg-surface p-5">
        <input type="file" name="file" accept=".csv,text/csv" required className="block w-full text-sm" />
        <button disabled={pending} className="mt-4 rounded-lg bg-brand px-5 py-2 font-medium text-on-brand disabled:opacity-50">
          {pending ? "Importing…" : "Import"}
        </button>
      </form>
      {report && (
        <div className="mt-4 rounded-xl border bg-surface p-5 text-sm">
          <div className="font-semibold">
            Added {report.added} · duplicates skipped {report.duplicates} · new topics {report.topicsCreated} · errors {report.errors.length}
          </div>
          {report.errors.length > 0 && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-bad">
              {report.errors.slice(0, 100).map((e, i) => <li key={i}>Line {e.line}: {e.message}</li>)}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
