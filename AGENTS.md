# Agent instructions

This repository is a personal Bangladesh government-job exam prep app (Next.js 15 + Prisma/SQLite in `app/`).

**Before doing anything, read `HANDOFF.md` in this folder.** It describes the exact state where the previous agent stopped,
what to do next, how to run the project, conventions (semantic colour tokens for dark mode, i18n via `src/lib/i18n.ts`),
the data state, and the user's last prompt.

Hard rules:
- `npm run seed` in `app/` **wipes all data** — do not run it without the user's explicit OK.
- Stop only processes you started. Port 3000 on this machine belongs to another program; use `npm run dev -- -p 3456`.
- Stop the dev server before `npx prisma generate` (Windows file-lock error otherwise).
- Do not present AI-drafted questions or notes as verified; they are marked `ai-draft` / "unreviewed".
