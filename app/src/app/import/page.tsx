import ImportForm from "@/components/ImportForm";

export default function ImportPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold">Import questions (CSV)</h1>
      <p className="mt-2 text-muted">
        Upload a UTF-8 CSV. <a className="text-brand-ink underline" href="/question-template.csv" download>Download template</a>
      </p>
      <div className="mt-4 rounded-xl border bg-surface p-4 text-sm text-muted">
        <b>Columns:</b> subject, topic, question, optionA, optionB, optionC, optionD, correct (A–D or 1–4), explanation, difficulty (1–3), source.
        <br /><b>subject</b> must already exist (slug or name: bangla, english, bd-affairs, intl-affairs, geography, science, computer, math, mental, ethics, banking).
        <br /><b>topic</b> is matched by slug or name and is created automatically if new. Duplicate questions are skipped.
        <br />Save from Excel as <i>CSV UTF-8</i> so Bangla text stays intact.
      </div>
      <div className="mt-5"><ImportForm /></div>
    </div>
  );
}
