"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import {
  TOOL_CATEGORIES,
  TOOL_COUNTS,
  TOOLS_REGISTRY,
} from "@/lib/tools-registry";
import { ToolCard } from "@/components/tools/ToolCard";

export function ToolDirectoryClient({
  initialCategory = "All",
  initialAvailability = "all",
  initialQuery = "",
}: {
  initialCategory?: string;
  initialAvailability?: string;
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [availability, setAvailability] = useState(initialAvailability);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS_REGISTRY.filter((t) => {
      if (category !== "All" && t.category !== category) return false;
      if (availability !== "all" && t.availability !== availability)
        return false;
      if (q) {
        const hay =
          `${t.name} ${t.description} ${t.category} ${t.slug} ${t.input_formats.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, category, availability]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${TOOL_COUNTS.total} document tools by name or format…`}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-brand dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="All">All categories ({TOOL_CATEGORIES.length})</option>
          {TOOL_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          aria-label="Filter by availability"
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-brand dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="all">All status ({TOOL_COUNTS.total})</option>
          <option value="available">Available ({TOOL_COUNTS.available})</option>
          <option value="planned">Planned ({TOOL_COUNTS.planned})</option>
        </select>
      </div>

      <p className="text-sm text-slate-500 dark:text-slate-400">
        Showing <strong className="text-slate-900 dark:text-white">{filtered.length}</strong>{" "}
        of {TOOL_COUNTS.total} tools.
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center dark:border-slate-700">
          <p className="font-medium">No matching tools found.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("All");
              setAvailability("all");
            }}
            className="mt-3 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-hover"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      )}
    </div>
  );
}
