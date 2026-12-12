"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

export async function removeBookmark(questionId: string) {
  await db.bookmark.deleteMany({ where: { questionId } });
  revalidatePath("/saved");
}
export async function resolveReport(id: string) {
  await db.questionReport.update({ where: { id }, data: { resolved: true } });
  revalidatePath("/saved");
}
