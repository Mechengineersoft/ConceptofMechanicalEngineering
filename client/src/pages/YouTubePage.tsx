import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import type { YouTubeVideo, SiteSettings } from "../lib/types";
import GlassCard from "../components/GlassCard";
import { useSeo } from "../lib/useSeo";
import { track } from "../lib/analytics";

export default function YouTubePage() {
  useSeo({ title: "YouTube Lectures", description: "Video lectures from Concept of Mechanical Engineering by S M." });
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [settings, setSettings] = useState<Partial<SiteSettings>>({});

  useEffect(() => {
    api.get<YouTubeVideo[]>("/youtube?publishedOnly=true").then(setVideos).catch(() => {});
    api.get<SiteSettings>("/settings").then(setSettings).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-5 md:px-6 py-14">
      <section className="text-center mb-10">
        <h1 className="text-3xl font-extrabold">Concept of Mechanical Engineering by S M</h1>
        <p className="muted mt-3">Video lectures that pair with the structured study notes on this platform.</p>
        <a href={settings.youtube_channel_url as string} target="_blank" rel="noreferrer" className="btn-primary inline-flex mt-6">▶ Subscribe on YouTube</a>
      </section>

      {videos.length === 0 ? (
        <GlassCard className="p-10 text-center muted">No lectures have been attached yet — add them from Admin → YouTube Videos.</GlassCard>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {videos.map((v) => (
            <GlassCard key={v.id} className="overflow-hidden p-0">
              <img src={v.thumbnail} alt={v.title} className="w-full aspect-video object-cover" />
              <div className="p-4">
                <p className="font-semibold text-sm">{v.title}</p>
                <a href={v.url} target="_blank" rel="noreferrer" onClick={() => track("video_clicked", { videoId: v.videoId, title: v.title })} className="text-accent-cyan text-xs hover:underline">Watch on YouTube →</a>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
