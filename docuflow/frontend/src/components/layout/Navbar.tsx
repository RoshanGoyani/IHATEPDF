import Link from "next/link";
import { ThemeSwitcher } from "@/components/common/ThemeSwitcher";
import { TOOL_COUNTS } from "@/lib/tools-registry";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/tools", label: `All Tools (${TOOL_COUNTS.total})` },
  { href: "/tools?category=Organize+PDF", label: "PDF Tools" },
  { href: "/tools?category=Convert+to+PDF", label: "Convert" },
  { href: "/tools?category=Edit+PDF", label: "Edit" },
  { href: "/tools?category=OCR+Tools", label: "OCR" },
  { href: "/tools?category=AI+Tools", label: "AI Tools" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold text-lg tracking-tight shrink-0"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white text-sm font-bold shadow-sm">
            DF
          </span>
          <span>DocuFlow</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeSwitcher />
          <Link
            href="/tools"
            className="rounded-lg bg-brand px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-brand-hover"
          >
            Explore Tools
          </Link>
        </div>
      </div>
    </header>
  );
}
