"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { href: string; label: string; icon: "home" | "book" | "learn" | "chart" | "star" | "upload" };

const ICONS: Record<Item["icon"], React.ReactNode> = {
  home: <path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10" />,
  book: <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5zM19 19v2H6" />,
  learn: <path d="M2 9l10-5 10 5-10 5L2 9zM6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5M22 9v6" />,
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  star: <path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9L12 3z" />,
  upload: <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />,
};

function Icon({ name }: { name: Item["icon"] }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICONS[name]}
    </svg>
  );
}

function isActive(path: string, href: string) {
  return href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
}

/** Top navigation (desktop) */
export function TopNav({ items }: { items: Item[] }) {
  const path = usePathname();
  return (
    <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
      {items.map((it) => (
        <Link
          key={it.href}
          href={it.href}
          aria-current={isActive(path, it.href) ? "page" : undefined}
          className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
            isActive(path, it.href) ? "bg-brand-soft text-brand-ink" : "text-muted hover:bg-surface2 hover:text-fg"
          }`}
        >
          {it.label}
        </Link>
      ))}
    </nav>
  );
}

/** Bottom tab bar (mobile) — hidden while taking an exam so it never covers answers */
export function BottomNav({ items }: { items: Item[] }) {
  const path = usePathname();
  if (path.startsWith("/attempt/")) return null;
  const main = items.filter((i) => i.icon !== "upload");
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t bg-surface/95 backdrop-blur md:hidden" aria-label="Main">
      <div className="mx-auto grid max-w-md grid-cols-5">
        {main.map((it) => {
          const active = isActive(path, it.href);
          return (
            <Link
              key={it.href}
              href={it.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${active ? "text-brand-ink" : "text-muted"}`}
            >
              <Icon name={it.icon} />
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
