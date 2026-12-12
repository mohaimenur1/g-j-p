"use server";

import { importQuestions, type ImportReport } from "@/lib/importQuestions";

export async function importAction(_prev: ImportReport | null, fd: FormData): Promise<ImportReport> {
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { added: 0, duplicates: 0, topicsCreated: 0, errors: [{ line: 0, message: "No file chosen" }] };
  }
  return importQuestions(await file.text());
}
