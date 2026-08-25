import React, { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { api } from "../lib/api";
import GlassCard from "../components/GlassCard";

const OPTIONS = [
  { key: "new_study_material", label: "New Study Material" },
  { key: "new_youtube_lectures", label: "New YouTube Lectures" },
  { key: "new_subjects", label: "New Subjects" },
  { key: "exam_viva_resources", label: "Exam / Viva Resources" },
  { key: "future_batches", label: "Future Batches" },
  { key: "announcements", label: "Announcements" },
];

export default function Preferences() {
  const [params] = useSearchParams();
  const email = params.get("email") || "";
  const [selected, setSelected] = useState<string[]>(["new_study_material"]);
  const [status, setStatus] = useState<"idle" | "saved">("idle");

  function toggle(key: string) {
    setSelected((s) => (s.includes(key) ? s.filter((k) => k !== key) : [...s, key]));
  }

  async function save() {
    await api.post("/subscribers/preferences", { email, preferences: selected });
    setStatus("saved");
  }

  return (
    <div className="mx-auto max-w-md px-6 py-24">
      <GlassCard className="p-8">
        <h1 className="text-xl font-bold mb-1">Notification Preferences</h1>
        <p className="muted text-sm mb-5">{email}</p>
        <div className="space-y-2 mb-6">
          {OPTIONS.map((o) => (
            <label key={o.key} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={selected.includes(o.key)} onChange={() => toggle(o.key)} />
              {o.label}
            </label>
          ))}
        </div>
        <button onClick={save} className="btn-primary w-full">{status === "saved" ? "Saved ✓" : "Save Preferences"}</button>
        <Link to="/" className="btn-secondary w-full inline-flex justify-center mt-3">Back to Home</Link>
      </GlassCard>
    </div>
  );
}
