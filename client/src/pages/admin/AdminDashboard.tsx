import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import GlassCard from "../../components/GlassCard";

interface Stats {
  publishedSubjects: number;
  publishedLessons: number;
  draftLessons: number;
  scheduledLessons: number;
  publishedVideos: number;
  totalSubscribers: number;
  newEnquiries: number;
  openContentGaps: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => { api.get<Stats>("/admin/dashboard").then(setStats).catch(() => {}); }, []);

  const cards = stats
    ? [
        ["Published Subjects", stats.publishedSubjects, "📘"],
        ["Published Lessons", stats.publishedLessons, "📄"],
        ["Draft Lessons", stats.draftLessons, "📝"],
        ["Scheduled", stats.scheduledLessons, "🕒"],
        ["YouTube Videos", stats.publishedVideos, "▶️"],
        ["Subscribers", stats.totalSubscribers, "📧"],
        ["New Enquiries", stats.newEnquiries, "✉️"],
        ["Content Gaps", stats.openContentGaps, "🕳"],
      ]
    : [];

  return (
    <div>
      <h1 className="text-xl font-bold mb-6">Dashboard</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {cards.map(([label, value, icon]) => (
          <GlassCard key={label as string} className="p-5">
            <div className="text-2xl mb-2">{icon}</div>
            <p className="text-2xl font-extrabold">{value as number}</p>
            <p className="muted text-xs">{label}</p>
          </GlassCard>
        ))}
        {!stats && <p className="muted col-span-full">Loading…</p>}
      </div>

      <h2 className="text-sm uppercase tracking-wide muted mb-3">Quick Actions</h2>
      <div className="flex flex-wrap gap-3">
        <Link to="/admin/subjects" className="btn-secondary text-sm">+ Add Subject</Link>
        <Link to="/admin/topics" className="btn-secondary text-sm">+ Add Topic</Link>
        <Link to="/admin/lessons" className="btn-secondary text-sm">+ Create Lesson</Link>
        <Link to="/admin/youtube" className="btn-secondary text-sm">+ Add YouTube Lecture</Link>
        <Link to="/admin/quizzes" className="btn-secondary text-sm">+ Create Quiz</Link>
        <Link to="/admin/media" className="btn-secondary text-sm">+ Upload Media</Link>
      </div>
    </div>
  );
}
