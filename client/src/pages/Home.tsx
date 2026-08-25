import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { useSeo } from "../lib/useSeo";
import { track } from "../lib/analytics";
import { getLastLesson } from "../lib/progress";
import MathCaptcha from "../components/MathCaptcha";
import type { Subject, FounderProfile, SiteSettings } from "../lib/types";
import GlassCard from "../components/GlassCard";
import SubjectCard from "../components/SubjectCard";

export default function Home() {
  useSeo({ title: "Home", description: "Concept-focused Mechanical Engineering learning — structured notes, formulas, diagrams and lecture-based learning." });
  useEffect(() => { track("page_view", { page: "home" }); }, []);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [testimonials, setTestimonials] = useState<{ id: number; studentName: string; testimonialText: string; course?: string }[]>([]);
  const [founder, setFounder] = useState<FounderProfile | null>(null);
  const [settings, setSettings] = useState<Partial<SiteSettings>>({});
  const [subEmail, setSubEmail] = useState("");
  const [subName, setSubName] = useState("");
  const [subStatus, setSubStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [captcha, setCaptcha] = useState({ token: "", answer: "" });
  const lastLesson = getLastLesson();

  useEffect(() => {
    api.get<Subject[]>("/subjects?publishedOnly=true&featured=true").then(setSubjects).catch(() => {});
    api.get<FounderProfile>("/founder").then(setFounder).catch(() => {});
    api.get<SiteSettings>("/settings").then(setSettings).catch(() => {});
    api.get("/testimonials?publishedOnly=true").then(setTestimonials as any).catch(() => {});
  }, []);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    setSubStatus("sending");
    try {
      await api.post("/subscribers", { name: subName, email: subEmail, preferences: ["new_study_material", "new_youtube_lectures"], captchaToken: captcha.token, captchaAnswer: captcha.answer });
      track("subscription", {});
      setSubStatus("done");
      setSubEmail(""); setSubName("");
    } catch {
      setSubStatus("error");
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 md:px-6">
      {/* HERO */}
      <section className="relative py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center blueprint-grid rounded-3xl">
        <div>
          <span className="badge mb-5">⚙️ Mechanical Engineering Education</span>
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight">
            {settings.hero_headline || "Learn Mechanical Engineering. Understand the Concepts."}
          </h1>
          <p className="muted mt-5 text-base md:text-lg max-w-lg">
            {settings.hero_subtext ||
              "Concept-focused learning for B.Tech Mechanical Engineering students, with structured notes, visual explanations and lecture-based learning."}
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <Link to="/study" className="btn-primary">Explore Study Material</Link>
            <a href={settings.youtube_channel_url as string} target="_blank" rel="noreferrer" className="btn-secondary">▶ Watch on YouTube</a>
            <Link to="/contact" className="btn-secondary">Ask About Future Batches</Link>
          </div>
          <div className="flex flex-wrap gap-2 mt-8">
            {(founder?.qualifications || ["M.Tech in Mechanical Engineering (Thermal Engineering)", "MCA"]).map((q) => (
              <span key={q} className="badge">{q}</span>
            ))}
            <span className="badge">B.Tech Mechanical Engineering Focus</span>
            <span className="badge">Concept-Based Learning</span>
          </div>
        </div>

        <div className="flex justify-center">
          <div className="glow-ring">
            <div className="glass float-anim w-56 h-56 md:w-72 md:h-72 rounded-[2rem] flex items-center justify-center overflow-hidden depth-3">
              {founder?.photo ? (
                <img src={founder.photo} alt={founder.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-6xl">🧑‍🏫</span>
              )}
            </div>
          </div>
        </div>
      </section>

      {lastLesson && (
        <section className="pb-4">
          <GlassCard className="p-5 flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-accent-cyan font-semibold">Continue Learning</p>
              <p className="font-medium">{lastLesson.title}</p>
              <p className="muted text-xs">{lastLesson.subjectName}</p>
            </div>
            <Link to={lastLesson.url} className="btn-secondary text-sm">Continue →</Link>
          </GlassCard>
        </section>
      )}

      {/* YOUTUBE */}
      <section className="py-14">
        <h2 className="text-2xl font-bold mb-2">Learn Alongside the Lectures</h2>
        <p className="muted mb-6">Concept of Mechanical Engineering by S M — video lectures that pair with these structured notes.</p>
        <GlassCard className="p-6 flex flex-col md:flex-row items-center gap-6">
          <div className="text-5xl">▶️</div>
          <div className="flex-1">
            <p className="font-semibold">Concept of Mechanical Engineering by S M</p>
            <p className="muted text-sm mt-1">Watch lectures that complement every subject on this platform.</p>
          </div>
          <a href={settings.youtube_channel_url as string} target="_blank" rel="noreferrer" className="btn-primary whitespace-nowrap">
            Watch on YouTube
          </a>
        </GlassCard>
      </section>

      {/* FEATURED SUBJECTS */}
      <section className="py-14">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Explore Study Material</h2>
          <Link to="/study" className="text-sm text-accent-cyan hover:underline">View all →</Link>
        </div>
        {subjects.length === 0 ? (
          <GlassCard className="p-8 text-center muted">No study material has been published yet. Check back soon.</GlassCard>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {subjects.map((s) => <SubjectCard key={s.id} subject={s} />)}
          </div>
        )}
      </section>

      {/* WHY LEARN HERE */}
      <section className="py-14">
        <h2 className="text-2xl font-bold mb-6">Learn the Concept, Not Just the Formula</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            ["🎯", "Concept First", "Understand why, not just how — every lesson explains the underlying idea."],
            ["📝", "Structured Notes", "Organized like a textbook: Subject → Unit → Topic → Lesson."],
            ["🎥", "Lecture Support", "Watch the related YouTube lecture right next to the notes."],
            ["🎓", "Exam & Viva Ready", "Dedicated formula sheets, viva questions and quick revision blocks."],
          ].map(([icon, title, desc]) => (
            <GlassCard key={title as string} className="p-6">
              <div className="text-3xl mb-3">{icon}</div>
              <h3 className="font-semibold mb-1">{title}</h3>
              <p className="muted text-sm">{desc}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="py-14">
          <h2 className="text-2xl font-bold mb-6">What Students Say</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {testimonials.map((t) => (
              <GlassCard key={t.id} className="p-6">
                <p className="text-sm italic">"{t.testimonialText}"</p>
                <p className="text-xs muted mt-3">— {t.studentName}{t.course ? `, ${t.course}` : ""}</p>
              </GlassCard>
            ))}
          </div>
        </section>
      )}

      {/* SUBSCRIBE */}
      <section className="py-16">
        <GlassCard className="p-8 md:p-10 text-center">
          <h2 className="text-2xl font-bold mb-2">Stay Updated With New Learning Content</h2>
          <p className="muted mb-6 max-w-lg mx-auto">Get notified when new study material, lectures and learning resources are published.</p>
          {subStatus === "done" ? (
            <p className="text-emerald-400 font-medium">Almost there — check your email to confirm your subscription. Unsubscribe anytime.</p>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col gap-3 max-w-md mx-auto">
              <div className="flex flex-col sm:flex-row gap-3">
                <input value={subName} onChange={(e) => setSubName(e.target.value)} placeholder="Name" className="flex-1 rounded-full bg-white/5 border border-white/10 px-4 py-3 text-sm outline-none focus:border-accent/50" />
                <input value={subEmail} onChange={(e) => setSubEmail(e.target.value)} type="email" required placeholder="Email" className="flex-1 rounded-full bg-white/5 border border-white/10 px-4 py-3 text-sm outline-none focus:border-accent/50" />
              </div>
              {settings.captcha_enabled ? <div className="mx-auto"><MathCaptcha onReady={setCaptcha} /></div> : null}
              <button className="btn-primary whitespace-nowrap" disabled={subStatus === "sending"}>{subStatus === "sending" ? "Subscribing…" : "Subscribe"}</button>
            </form>
          )}
          {subStatus === "error" && <p className="text-red-400 text-sm mt-3">Something went wrong — please try again.</p>}
        </GlassCard>
      </section>
    </div>
  );
}
