/**
 * Shared loading skeletons for GitHub telemetry widgets so Suspense fallbacks
 * and client fallback fetches stay visually identical without duplicating markup.
 */
export function CodebaseLanguageStripSkeleton() {
  return (
    <div className="w-full py-4 border-t border-theme-border/60 animate-pulse">
      <div className="h-3 w-48 rounded bg-theme-surface-elevated mb-3" />
      <div className="h-2.5 w-full rounded-full bg-theme-surface-elevated mb-3" />
      <div className="flex gap-3">
        <div className="h-2.5 w-16 rounded bg-theme-surface-elevated" />
        <div className="h-2.5 w-16 rounded bg-theme-surface-elevated" />
        <div className="h-2.5 w-16 rounded bg-theme-surface-elevated" />
      </div>
    </div>
  );
}

export function GitHubContributionGraphSkeleton() {
  return (
    <div className="w-full mb-10 sm:mb-14 rounded-2xl border border-[#1b2333] bg-[#0b0f17] p-5 sm:p-7 md:p-8 shadow-2xl shadow-black/40 animate-pulse">
      <div className="h-5 w-64 rounded bg-[#141c2b] mb-3" />
      <div className="h-7 w-80 rounded bg-[#141c2b] mb-6" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div className="h-16 rounded-xl bg-[#111722]" />
        <div className="h-16 rounded-xl bg-[#111722]" />
        <div className="h-16 rounded-xl bg-[#111722]" />
        <div className="h-16 rounded-xl bg-[#111722]" />
      </div>
      <div className="h-28 w-full rounded-xl bg-[#111722]" />
    </div>
  );
}
