import React, { useEffect, useRef, useState } from "react";
import { api } from "../../lib/api";
import type { FounderProfile } from "../../lib/types";
import GlassCard from "../../components/GlassCard";
import { useAuth } from "../../context/AuthContext";
import { canManageSettings } from "../../lib/permissions";

export default function AdminFounder() {
  const { admin } = useAuth();
  const readOnly = !canManageSettings(admin?.role);
  const [founder, setFounder] = useState<FounderProfile | null>(null);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => { api.get<FounderProfile>("/founder").then(setFounder); }, []);

  function set(patch: Partial<FounderProfile>) { setFounder((f) => (f ? { ...f, ...patch } : f)); }

  async function save() {
    if (!founder) return;
    await api.patch("/founder", founder);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function uploadPhoto(file: File) {
    const form = new FormData();
    form.append("file", file);
    const media = await api.post<{ url: string }>("/media/upload", form);
    const fullUrl = api.uploadUrl("").replace("/api", "") + media.url;
    set({ photo: fullUrl });
  }

  if (!founder) return <div className="muted">Loading…</div>;

  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-bold mb-5">Founder Profile</h1>
      <GlassCard className="p-6 space-y-4" hover={false}>
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-2xl glass overflow-hidden flex items-center justify-center">
            {founder.photo ? <img src={founder.photo} className="w-full h-full object-cover" /> : <span className="text-3xl">🧑‍🏫</span>}
          </div>
          <div>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && uploadPhoto(e.target.files[0])} />
            {!readOnly && <button onClick={() => fileRef.current?.click()} className="btn-secondary !py-2 !px-4 text-xs">Upload Photo</button>}
          </div>
        </div>
        <Field label="Name" value={founder.name} onChange={(v) => set({ name: v })} disabled={readOnly} />
        <Field label="Professional Title" value={founder.title} onChange={(v) => set({ title: v })} disabled={readOnly} />
        <Field label="Short Bio" value={founder.shortBio || ""} onChange={(v) => set({ shortBio: v })} area disabled={readOnly} />
        <Field label="Teaching Philosophy / Long Bio" value={founder.longBio || ""} onChange={(v) => set({ longBio: v })} area disabled={readOnly} />
        <Field label="Email" value={founder.email || ""} onChange={(v) => set({ email: v })} disabled={readOnly} />
        <Field label="Phone" value={founder.phone || ""} onChange={(v) => set({ phone: v })} disabled={readOnly} />
        <Field label="WhatsApp" value={founder.whatsapp || ""} onChange={(v) => set({ whatsapp: v })} disabled={readOnly} />
        <div>
          <label className="text-xs muted block mb-1">Qualifications (one per line)</label>
          <textarea disabled={readOnly} rows={3} value={(founder.qualifications || []).join("\n")} onChange={(e) => set({ qualifications: e.target.value.split("\n") })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm disabled:opacity-50" />
        </div>
        {!readOnly && <button onClick={save} className="btn-primary !py-2 !px-5 text-sm">{saved ? "Saved ✓" : "Save"}</button>}
        {readOnly && <p className="text-xs muted">Your role can view the founder profile but not edit it.</p>}
      </GlassCard>
    </div>
  );
}

function Field({ label, value, onChange, area, disabled }: { label: string; value: string; onChange: (v: string) => void; area?: boolean; disabled?: boolean }) {
  return (
    <div>
      <label className="text-xs muted block mb-1">{label}</label>
      {area ? (
        <textarea disabled={disabled} rows={3} value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm disabled:opacity-50" />
      ) : (
        <input disabled={disabled} value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm disabled:opacity-50" />
      )}
    </div>
  );
}
