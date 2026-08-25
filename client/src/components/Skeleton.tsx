import React from "react";

export function SkeletonLine({ width = "100%" }: { width?: string }) {
  return <div className="h-3 rounded-full bg-white/8 animate-pulse" style={{ width }} />;
}

export function SkeletonCard() {
  return (
    <div className="glass p-6 space-y-3">
      <div className="h-8 w-8 rounded-lg bg-white/8 animate-pulse" />
      <SkeletonLine width="70%" />
      <SkeletonLine width="90%" />
      <SkeletonLine width="40%" />
    </div>
  );
}

export function SkeletonCardGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => <SkeletonCard key={i} />)}
    </div>
  );
}

export function SkeletonLessonPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 md:px-6 py-8 grid lg:grid-cols-[260px_1fr_240px] gap-6">
      <div className="hidden lg:block glass p-4 h-64 animate-pulse" />
      <div className="space-y-4">
        <div className="glass p-8 space-y-3">
          <SkeletonLine width="60%" />
          <SkeletonLine width="90%" />
        </div>
        <div className="glass p-8 space-y-3">
          <SkeletonLine /><SkeletonLine width="95%" /><SkeletonLine width="80%" /><SkeletonLine width="88%" />
        </div>
      </div>
      <div className="hidden xl:block glass p-4 h-48 animate-pulse" />
    </div>
  );
}
