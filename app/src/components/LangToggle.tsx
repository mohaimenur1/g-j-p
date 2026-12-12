import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getLang } from "@/lib/i18n";

export default async function LangToggle() {
  const lang = await getLang();
  async function toggle() {
    "use server";
    const jar = await cookies();
    const cur = jar.get("lang")?.value === "en" ? "en" : "bn";
    jar.set("lang", cur === "bn" ? "en" : "bn", { path: "/", maxAge: 60 * 60 * 24 * 365 });
    revalidatePath("/", "layout");
  }
  return (
    <form action={toggle}>
      <button className="rounded-full border border-brand px-4 py-2 text-sm font-medium text-brand-ink hover:bg-brand-soft">
        {lang === "bn" ? "English" : "বাংলা"}
      </button>
    </form>
  );
}
