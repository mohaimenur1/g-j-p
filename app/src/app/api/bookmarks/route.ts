import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Toggles a bookmark; returns the new state.
export async function POST(req: Request) {
  const { questionId } = (await req.json().catch(() => ({}))) as { questionId?: string };
  if (!questionId) return NextResponse.json({ error: "bad request" }, { status: 400 });
  const existing = await db.bookmark.findUnique({ where: { questionId } });
  if (existing) {
    await db.bookmark.delete({ where: { questionId } });
    return NextResponse.json({ bookmarked: false });
  }
  await db.bookmark.create({ data: { questionId } });
  return NextResponse.json({ bookmarked: true });
}
