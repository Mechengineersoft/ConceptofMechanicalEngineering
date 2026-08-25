import React, { useEffect, useState } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import { api } from "../lib/api";
import type { Topic, Lesson } from "../lib/types";
import GlassCard from "../components/GlassCard";

export default function TopicPage() {
  const { slug } = useParams();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      // topics list endpoint doesn't filter by slug directly; fetch all and find —
      // fine at this content scale, swap for a dedicated endpoint as content grows.
      const allSubjects = await api.get<any[]>("/subjects?publishedOnly=true");
      for (const s of allSubjects) {
        const full = await api.get<any>(`/subjects/${s.slug}`);
        for (const unit of full.units || []) {
          const found = unit.topics.find((t: Topic) => t.slug === slug);
          if (found) {
            setTopic(found);
            const topicLessons = await api.get<Lesson[]>(`/lessons?topicId=${found.id}&status=published`);
            setLessons(topicLessons);
            setLoading(false);
            return;
          }
        }
      }
      setLoading(false);
    }
    if (slug) load();
  }, [slug]);

  if (loading) return <div className="mx-auto max-w-3xl px-6 py-20 text-center muted">Loading…</div>;
  if (!topic) return <div className="mx-auto max-w-3xl px-6 py-20 text-center muted">Topic not found.</div>;
  if (lessons.length === 1) return <Navigate to={`/study/lesson/${lessons[0].slug}`} replace />;

  return (
    <div className="mx-auto max-w-4xl px-5 md:px-6 py-14">
      <h1 className="text-2xl font-bold mb-2">{topic.name}</h1>
      <p className="muted mb-8">{topic.shortDescription}</p>
      <div className="space-y-3">
        {lessons.map((l) => (
          <Link key={l.id} to={`/study/lesson/${l.slug}`}>
            <GlassCard className="p-5">
              <p className="font-semibold">{l.title}</p>
              <p className="muted text-sm">{l.shortDescription}</p>
            </GlassCard>
          </Link>
        ))}
        {lessons.length === 0 && <GlassCard className="p-8 text-center muted">No lessons published for this topic yet.</GlassCard>}
      </div>
    </div>
  );
}
