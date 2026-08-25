import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../lib/api";
import type { Subject } from "../lib/types";
import GlassCard from "../components/GlassCard";
import { useSeo } from "../lib/useSeo";
import { track } from "../lib/analytics";

export default function SubjectPage() {
  useSeo({ title: subject?.name || "Subject", description: subject?.shortDescription });
  useEffect(() => { if (subject) track("subject_opened", { subjectId: subject.id, subjectName: subject.name }); }, [subject]);
  const { slug } = useParams();
  const [subject, setSubject] = useState<Subject | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    api.get<Subject>(`/subjects/${slug}`).then(setSubject).catch(() => setNotFound(true));
  }, [slug]);

  if (notFound) return <div className="mx-auto max-w-3xl px-6 py-20 text-center muted">Subject not found.</div>;
  if (!subject) return <div className="mx-auto max-w-3xl px-6 py-20 text-center muted">Loading…</div>;

  return (
    <div className="mx-auto max-w-6xl px-5 md:px-6 py-10">
      <nav className="text-xs muted mb-6">
        <Link to="/">Home</Link> <span>/</span> <Link to="/study">Study</Link> <span>/</span> <span className="text-white">{subject.name}</span>
      </nav>

      <section className="grid md:grid-cols-3 gap-8 mb-10">
        <GlassCard className="p-8 md:col-span-2">
          <div className="flex items-center gap-2 flex-wrap mb-3">
            {subject.isDemo && <span className="badge">Demo Content</span>}
            <span className="badge capitalize">{subject.difficulty || "beginner"}</span>
          </div>
          <h1 className="text-3xl font-extrabold">{subject.name}</h1>
          <p className="muted mt-3">{subject.description || subject.shortDescription}</p>
          <div className="flex flex-wrap gap-3 mt-6">
            <a href="#units" className="btn-primary">Start Learning</a>
          </div>
        </GlassCard>
        <GlassCard className="p-6">
          <p className="text-xs uppercase tracking-wide muted mb-3">Learning Objectives</p>
          <ul className="space-y-2 text-sm">
            {(subject.learningObjectives || []).map((o, i) => (
              <li key={i} className="flex gap-2"><span className="text-emerald-400">✓</span>{o}</li>
            ))}
          </ul>
        </GlassCard>
      </section>

      <section id="units">
        <h2 className="text-xl font-bold mb-4">Units & Topics</h2>
        <div className="space-y-4">
          {(subject.units || []).map((unit) => (
            <GlassCard key={unit.id} className="p-5">
              <p className="font-semibold mb-2">Unit {unit.unitNumber}: {unit.name}</p>
              <ul className="grid sm:grid-cols-2 gap-2">
                {unit.topics.map((topic) => (
                  <li key={topic.id}>
                    <Link to={`/study/topic/${topic.slug}`} className="block rounded-xl px-3 py-2 text-sm hover:bg-white/5 transition-colors">
                      {topic.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </GlassCard>
          ))}
          {(subject.units || []).length === 0 && (
            <GlassCard className="p-8 text-center muted">No units published for this subject yet.</GlassCard>
          )}
        </div>
      </section>
    </div>
  );
}
