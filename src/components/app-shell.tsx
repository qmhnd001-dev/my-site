"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Bot,
  CalendarDays,
  Gamepad2,
  GraduationCap,
  Home,
  Moon,
  Sun,
  Target,
  Timer,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { useTheme } from "@/components/theme-provider";
import { WelcomeGate } from "@/components/welcome-gate";
import { allSkills, tracks } from "@/data/curriculum";
import { withBase } from "@/lib/basePath";

interface NavLink {
  href: string;
  label: string;
  short: string;
  icon: LucideIcon;
  plain?: boolean;
}

const navLinks: NavLink[] = [
  { href: "/", label: "الرئيسية", short: "الرئيسية", icon: Home },
  { href: "/library", label: "الكتاب والبنوك", short: "الكتاب", icon: BookOpen },
  { href: "/game", label: "العب وحل", short: "العب", icon: Gamepad2 },
  { href: "/tutor", label: "مرشد الدرس", short: "المرشد", icon: Bot },
  { href: "/focus", label: "التركيز", short: "التركيز", icon: Timer },
  { href: "/plan", label: "الخطة", short: "الخطة", icon: CalendarDays },
  {
    href: "/hall/",
    label: "قاعة الاختبار (محوسب وورقي)",
    short: "القاعة",
    icon: GraduationCap,
    plain: true,
  },
];

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "تفعيل الوضع الفاتح" : "تفعيل الوضع الداكن"}
      className="focus-ring flex h-10 w-10 items-center justify-center rounded-full border border-line bg-paper text-muted transition-colors hover:text-brand"
    >
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

function isActive(pathname: string, href: string) {
  const clean = href.replace(/\/$/, "");
  if (!clean) return pathname === "/";
  return pathname === clean || pathname.startsWith(`${clean}/`);
}

function navItem(
  link: NavLink,
  className: string,
  mobile: boolean,
  active: boolean,
) {
  const content = mobile ? (
    <>
      <link.icon size={18} />
      <span>{link.short}</span>
    </>
  ) : (
    link.label
  );
  return link.plain ? (
    <a key={link.href} href={withBase(link.href)} className={className} aria-current={active ? "page" : undefined}>
      {content}
    </a>
  ) : (
    <Link key={link.href} href={link.href} className={className} aria-current={active ? "page" : undefined}>
      {content}
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" className="focus-ring flex shrink-0 items-center gap-2.5 rounded-xl">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand text-paper">
              <Target size={21} strokeWidth={2.2} />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-xl font-bold tracking-tight">فهم</span>
              <span className="mt-1 text-[10px] font-medium tracking-wide text-muted">
                تركيزك يصنع نتيجتك
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="التنقل الرئيسي">
            {navLinks.map((link) =>
              navItem(
                link,
                `focus-ring rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors ${
                  isActive(pathname, link.href)
                    ? "bg-brand/10 text-brand"
                    : "text-muted hover:bg-surface hover:text-ink"
                }`,
                false,
                isActive(pathname, link.href),
              ),
            )}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden rounded-full border border-line bg-surface px-3 py-1.5 text-[11px] font-medium text-muted xl:inline-flex">
              {tracks.length} مسارات · {allSkills.length} مهارة
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 md:pb-14 md:pt-10">
        {children}
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur-md lg:hidden"
        aria-label="التنقل السريع"
      >
        <div className="mx-auto grid max-w-2xl grid-cols-7 px-1 pb-[max(0.4rem,env(safe-area-inset-bottom))] pt-1.5">
          {navLinks.map((link) =>
            navItem(
              link,
              `focus-ring flex flex-col items-center gap-1 rounded-xl px-0.5 py-2 text-center text-[9px] font-semibold leading-tight ${
                isActive(pathname, link.href) ? "bg-brand/10 text-brand" : "text-muted"
              }`,
              true,
              isActive(pathname, link.href),
            ),
          )}
        </div>
      </nav>

      <WelcomeGate />
    </div>
  );
}
