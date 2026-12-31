import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock } from "lucide-react";
import type { DocuFlowTool } from "@/lib/tools-registry";

export function ToolCard({ tool }: { tool: DocuFlowTool }) {
  const isReady = tool.availability === "available";
  return (
    <Link
      href={`/tools/${tool.slug}`}
      className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
    >
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {tool.category}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
              isReady
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
            }`}
          >
            {isReady ? (
              <CheckCircle2 className="h-3 w-3" />
            ) : (
              <Clock className="h-3 w-3" />
            )}
            {isReady ? "Available" : "Planned"}
          </span>
        </div>

        <h3 className="text-base font-semibold text-slate-900 group-hover:text-brand dark:text-white">
          {tool.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
          {tool.description}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <span className="truncate font-mono">
          {tool.input_formats.slice(0, 3).join(" · ")}
        </span>
        <ArrowRight className="h-3.5 w-3.5 shrink-0 transition group-hover:translate-x-0.5 group-hover:text-brand" />
      </div>
    </Link>
  );
}
