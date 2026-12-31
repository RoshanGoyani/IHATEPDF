import Link from "next/link";
import { Search, ShieldCheck, Layers, Zap } from "lucide-react";
import {
  TOOL_CATEGORIES,
  TOOL_COUNTS,
  TOOLS_REGISTRY,
} from "@/lib/tools-registry";
import { ToolCard } from "@/components/tools/ToolCard";

const POPULAR_SLUGS = [
  "merge-pdf",
  "compress-pdf",
  "pdf-to-word",
  "word-to-pdf",
  "split-pdf",
  "pdf-to-excel",
  "img-meme",
  "txt-qr",
];

export default function HomePage() {
  const popular = POPULAR_SLUGS.map((s) =>
    TOOLS_REGISTRY.find((t) => t.slug === s)
  ).filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <main className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      {/* Hero */}
      <section className="mx-auto max-w-3xl text-center">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-soft px-3 py-1 text-xs font-semibold text-brand dark:border-brand/30 dark:bg-brand/15">
          {TOOL_COUNTS.total} Document Tools · {TOOL_COUNTS.available} Ready ·{" "}
          {TOOL_COUNTS.planned} Planned
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
          Everything You Need to Work With Documents.
        </h1>
        <p className="mt-4 text-base text-slate-600 sm:text-lg dark:text-slate-400">
          Convert, compress, edit, organize and manage your documents using one
          powerful online workspace.
        </p>

        <form action="/tools" className="mx-auto mt-8 flex max-w-xl gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              name="q"
              type="search"
              placeholder={`Search ${TOOL_COUNTS.total} document tools...`}
              className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm shadow-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-brand px-5 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-brand-hover"
          >
            Search
          </button>
        </form>
      </section>

      {/* Popular Tools */}
      <section className="mt-16">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-semibold">Popular Tools</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Frequently used PDF, Office, image, and text workflows.
            </p>
          </div>
          <Link
            href="/tools"
            className="text-sm font-medium text-brand hover:underline"
          >
            View all {TOOL_COUNTS.total} →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mt-16">
        <h2 className="mb-6 text-xl font-semibold">
          Browse {TOOL_CATEGORIES.length} Categories
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {TOOL_CATEGORIES.map((cat) => {
            const count = TOOLS_REGISTRY.filter((t) => t.category === cat).length;
            return (
              <Link
                key={cat}
                href={`/tools?category=${encodeURIComponent(cat)}`}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-medium transition hover:border-brand/50 hover:text-brand dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="truncate">{cat}</span>
                <span className="ml-2 rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {count}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Architecture Highlights */}
      <section className="mt-16 grid grid-cols-1 gap-5 md:grid-cols-3">
        {[
          {
            icon: Zap,
            title: "Async Processing Pipeline",
            desc: "Redis & Celery workers handle large document jobs cleanly outside the API process.",
          },
          {
            icon: ShieldCheck,
            title: "Security-First Design",
            desc: "Magic-byte validation, isolated workers, automatic TTL cleanup, and strict headers.",
          },
          {
            icon: Layers,
            title: "Honest Tool Availability",
            desc: "Every tool clearly shows whether its engine is ready locally or requires optional setup.",
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <Icon className="mb-3 h-5 w-5 text-brand" />
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {desc}
            </p>
          </div>
        ))}
      </section>
    </main>
  );
}
