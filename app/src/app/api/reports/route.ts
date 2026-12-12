import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  const { questionId, message } = (await req.json().catch(() => ({}))) as { questionId?: string; message?: string };
  if (!questionId || !message?.trim()) return NextResponse.json({ error: "bad request" }, { status: 400 });
  await db.questionReport.create({ data: { questionId, message: message.trim().slice(0, 1000) } });
  return NextResponse.json({ ok: true });
}
