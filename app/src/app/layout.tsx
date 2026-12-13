import type { Metadata, Viewport } from "next";
import { Noto_Sans_Bengali } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import LangToggle from "@/components/LangToggle";
import ThemeToggle from "@/components/ThemeToggle";
import { BottomNav, TopNav } from "@/components/NavLinks";
import { getLang, tr } from "@/lib/i18n";

const font = Noto_Sans_Bengali({ subsets: ["bengali", "latin"], variable: "--font-sans-bn" });

export const metadata: Metadata = {
  title: "Govt Job Prep — BCS, Bank, NTRCA, Grade 11–20",
  description: "Topic-wise practice and real-exam-style mock tests",
};
export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: dark)", color: "#0e1217" }, { media: "(prefers-color-scheme: light)", color: "#f5f7f9" }],
};

// Runs before first paint so the page never flashes the wrong theme.
const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const items = [
    { href: "/", label: tr("home", lang), icon: "home" as const },
    { href: "/learn", label: lang === "bn" ? "শিখুন" : "Learn", icon: "learn" as const },
    { href: "/practice", label: tr("practice", lang), icon: "book" as const },
    { href: "/dashboard", label: tr("dashboard", lang), icon: "chart" as const },
    { href: "/saved", label: tr("saved", lang), icon: "star" as const },
    { href: "/import", label: lang === "bn" ? "ইমপোর্ট" : "Import", icon: "upload" as const },
  ];
  return (
    <html lang={lang} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className={`${font.variable} antialiased`}>
        <header className="sticky top-0 z-30 border-b bg-surface/90 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
            <Link href="/" className="flex items-center gap-2 font-bold text-fg">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-on-brand">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              </span>
              <span className="hidden sm:inline">{tr("appName", lang)}</span>
            </Link>
            <TopNav items={items} />
            <div className="flex items-center gap-2">
              <LangToggle />
              <ThemeToggle label={lang === "bn" ? "থিম বদলাও" : "Toggle theme"} />
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6 pb-28 md:py-10 md:pb-12">{children}</main>
        <BottomNav items={items} />
      </body>
    </html>
  );
}
