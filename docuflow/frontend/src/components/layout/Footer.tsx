import Link from "next/link";
import { TOOL_COUNTS } from "@/lib/tools-registry";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:text-slate-400">
        <div>
          <span className="font-semibold text-slate-900 dark:text-white">
            DocuFlow
          </span>{" "}
          — {TOOL_COUNTS.total} cataloged tools ({TOOL_COUNTS.available}{" "}
          available, {TOOL_COUNTS.planned} planned).
        </div>
        <div className="flex flex-wrap gap-4">
          <Link href="/tools" className="hover:text-brand">
            All Tools
          </Link>
          <Link href="/tools?availability=available" className="hover:text-brand">
            Available Now
          </Link>
          <Link href="/tools?availability=planned" className="hover:text-brand">
            Roadmap
          </Link>
        </div>
      </div>
    </footer>
  );
}
