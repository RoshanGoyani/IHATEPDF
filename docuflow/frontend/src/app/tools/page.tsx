import { TOOL_COUNTS } from "@/lib/tools-registry";
import { ToolDirectoryClient } from "@/components/tools/ToolDirectoryClient";

export default async function ToolsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; availability?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">
          All Document Tools ({TOOL_COUNTS.total})
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          {TOOL_COUNTS.available} tools ready via DocPress engines ·{" "}
          {TOOL_COUNTS.planned} planned tools clearly labeled with required
          binaries or API keys.
        </p>
      </div>
      <ToolDirectoryClient
        initialQuery={params.q || ""}
        initialCategory={params.category || "All"}
        initialAvailability={params.availability || "all"}
      />
    </main>
  );
}
