import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import GlassCard from "../../components/GlassCard";

interface Summary {
  totalEvents: number;
  last7Days: number;
  last30Days: number;
  byType: [string, number][];
  mostViewedLessons: [string, number][];
  mostViewedSubjects: [string, number][];
  topSearches: [string, number][];
  topChatbotQuestions: [string, number][];
}

export default function AdminAnalytics() {
  const [data, setData] = useState<Summary | null>(null);
  useEffect(() => { api.get<Summary>("/analytics/summary").then(setData); }, []);

  if (!data) return <div className="muted">Loading…</div>;

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-bold">Analytics</h1>

      <div className="grid sm:grid-cols-3 gap-4">
        <GlassCard className="p-5"><p className="text-2xl font-extrabold">{data.totalEvents}</p><p className="muted text-xs">Total Events</p></GlassCard>
        <GlassCard className="p-5"><p className="text-2xl font-extrabold">{data.last7Days}</p><p className="muted text-xs">Last 7 Days</p></GlassCard>
        <GlassCard className="p-5"><p className="text-2xl font-extrabold">{data.last30Days}</p><p className="muted text-xs">Last 30 Days</p></GlassCard>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <RankedList title="Events by Type" rows={data.byType} />
        <RankedList title="Most Viewed Subjects" rows={data.mostViewedSubjects} />
        <RankedList title="Most Viewed Lessons" rows={data.mostViewedLessons} />
        <RankedList title="Students Are Searching For…" rows={data.topSearches} />
        <RankedList title="Top Chatbot Questions" rows={data.topChatbotQuestions} />
      </div>
    </div>
  );
}

function RankedList({ title, rows }: { title: string; rows: [string, number][] }) {
  return (
    <GlassCard className="p-5">
      <p className="font-semibold mb-3 text-sm">{title}</p>
      <ul className="space-y-1.5 text-sm">
        {rows.map(([label, count]) => (
          <li key={label} className="flex justify-between">
            <span className="muted truncate pr-3">{label}</span>
            <span className="font-medium">{count}</span>
          </li>
        ))}
        {rows.length === 0 && <li className="muted text-xs">No data yet.</li>}
      </ul>
    </GlassCard>
  );
}
