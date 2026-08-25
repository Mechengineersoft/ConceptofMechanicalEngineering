import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import type { FounderProfile, SiteSettings } from "../lib/types";
import GlassCard from "../components/GlassCard";
import { Link } from "react-router-dom";
import { useSeo } from "../lib/useSeo";

export default function About() {
  useSeo({ title: "About", description: "About the founder and Mech Engineer Soft." });
  const [founder, setFounder] = useState<FounderProfile | null>(null);
  const [settings, setSettings] = useState<Partial<SiteSettings>>({});

  useEffect(() => {
    api.get<FounderProfile>("/founder").then(setFounder).catch(() => {});
    api.get<SiteSettings>("/settings").then(setSettings).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-5 md:px-6 py-14 space-y-10">
      <section className="text-center">
        <h1 className="text-3xl font-extrabold">About {settings.site_name || "Concept of Mechanical Engineering by S M"}</h1>
        <p className="muted mt-3">{settings.parent_brand_tagline || "An educational initiative by Mech Engineer Soft"}</p>
      </section>

      <GlassCard className="p-8 flex flex-col md:flex-row gap-8 items-center">
        <div className="glow-ring shrink-0">
          <div className="glass w-40 h-40 rounded-3xl flex items-center justify-center overflow-hidden">
            {founder?.photo ? <img src={founder.photo} alt={founder.name} className="w-full h-full object-cover" /> : <span className="text-5xl">🧑‍🏫</span>}
          </div>
        </div>
        <div>
          <h2 className="text-xl font-bold">{founder?.name || "--------"}</h2>
          <p className="text-accent-cyan text-sm">{founder?.title || "--------"}</p>
          <div className="flex flex-wrap gap-2 mt-3">
            {(founder?.qualifications || []).map((q) => <span key={q} className="badge">{q}</span>)}
          </div>
          <p className="muted mt-4 text-sm">{founder?.shortBio || "--------"}</p>
        </div>
      </GlassCard>

      <GlassCard className="p-8">
        <h3 className="font-semibold mb-2">Teaching Philosophy</h3>
        <p className="muted text-sm">{founder?.longBio || "--------"}</p>
      </GlassCard>

      <GlassCard className="p-8">
        <h3 className="font-semibold mb-2">Why Mech Engineer Soft</h3>
        <p className="muted text-sm">
          {settings.parent_brand || "Mech Engineer Soft"} is the parent technology brand behind this platform — built to
          turn structured Mechanical Engineering teaching into a real, growing educational platform alongside the YouTube channel.
        </p>
      </GlassCard>

      <div className="flex justify-center gap-3">
        <Link to="/study" className="btn-primary">Explore Study Material</Link>
        <Link to="/contact" className="btn-secondary">Contact</Link>
      </div>
    </div>
  );
}
