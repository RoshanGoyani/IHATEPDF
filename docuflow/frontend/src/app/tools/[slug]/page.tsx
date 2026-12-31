import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, ChevronRight } from "lucide-react";
import {
  findToolBySlug,
  TOOLS_REGISTRY,
} from "@/lib/tools-registry";
import { ToolCard } from "@/components/tools/ToolCard";

export function generateStaticParams() {
  return TOOLS_REGISTRY.map((t) => ({ slug: t.slug }));
}

export default async function ToolDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = findToolBySlug(slug);
  if (!tool) notFound();

  const related = TOOLS_REGISTRY.filter(
    (t) => t.category === tool.category && t.slug !== tool.slug
  ).slice(0, 4);
  const isReady = tool.availability === "available";

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400"
      >
        <Link href="/" className="hover:text-brand">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/tools" className="hover:text-brand">
          Tools
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/tools?category=${encodeURIComponent(tool.category)}`}
          className="hover:text-brand"
        >
          {tool.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-slate-900 dark:text-white">
          {tool.name}
        </span>
      </nav>

      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              isReady
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
            }`}
          >
            {isReady ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <Clock className="h-3.5 w-3.5" />
            )}
            {isReady ? "Engine Available" : "Planned (Optional Dependency)"}
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {tool.category}
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight">{tool.name}</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          {tool.description}
        </p>

        <div className="mt-6 flex flex-wrap gap-2 text-xs font-mono">
          <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 dark:border-slate-700 dark:bg-slate-950">
            Accepted: {tool.input_formats.join(", ")}
          </span>
          <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 dark:border-slate-700 dark:bg-slate-950">
            Engine: {tool.engine}
          </span>
        </div>

        <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center dark:border-slate-700 dark:bg-slate-950">
          {isReady ? (
            <>
              <p className="font-medium text-slate-900 dark:text-white">
                Upload &amp; processing pipeline connects in Phase 4–8.
              </p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                This tool already has a working, tested implementation in your
                local DocPress app (<code>d:\wtp\wtp</code>).
              </p>
            </>
          ) : (
            <>
              <p className="font-medium text-amber-700 dark:text-amber-300">
                Explicitly marked Planned — no fake processing results.
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Requires <strong>{tool.requires_external}</strong> before this
                tool can run real jobs.
              </p>
            </>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-lg font-semibold">
            Related {tool.category} Tools
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => (
              <ToolCard key={r.slug} tool={r} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
