import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import type { Subject } from "../lib/types";
import SubjectCard from "../components/SubjectCard";
import GlassCard from "../components/GlassCard";
import { SkeletonCardGrid } from "../components/Skeleton";
import { useSeo } from "../lib/useSeo";
import { track } from "../lib/analytics";

export default function Study() {
  useSeo({ title: "Study", description: "Browse Mechanical Engineering subjects, units and topics." });
  useEffect(() => { track("page_view", { page: "study" }); }, []);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    api.get<Subject[]>("/subjects?publishedOnly=true").then(setSubjects).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = subjects.filter((s) => s.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="mx-auto max-w-6xl px-5 md:px-6 py-14">
      <section className="text-center mb-10">
        <span className="badge mb-4">Mechanical Engineering</span>
        <h1 className="text-3xl md:text-4xl font-extrabold">Explore Mechanical Engineering</h1>
        <p className="muted mt-3 max-w-xl mx-auto">Learn concepts through structured notes, explanations and lecture-based learning.</p>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search subjects, topics, formulas, concepts..."
          className="mt-6 w-full max-w-lg mx-auto block rounded-full bg-white/5 border border-white/10 px-5 py-3 text-sm outline-none focus:border-accent/50"
        />
      </section>

      {loading ? (
        <SkeletonCardGrid />
      ) : filtered.length === 0 ? (
        <GlassCard className="p-10 text-center muted">No study material has been published for this search yet.</GlassCard>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((s) => <SubjectCard key={s.id} subject={s} />)}
        </div>
      )}

      <GlassCard className="p-6 mt-10 flex items-center justify-between flex-wrap gap-4">
        <div>
          <p className="font-semibold">M.Tech · Computer Applications · Programming · Web Development</p>
          <p className="muted text-sm">Coming soon as the platform grows.</p>
        </div>
        <span className="badge">Coming Soon</span>
      </GlassCard>
    </div>
  );
}
