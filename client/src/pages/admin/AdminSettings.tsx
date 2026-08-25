import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { SiteSettings } from "../../lib/types";
import GlassCard from "../../components/GlassCard";
import { useAuth } from "../../context/AuthContext";
import { canManageSettings } from "../../lib/permissions";

export default function AdminSettings() {
  const [settings, setSettings] = useState<Partial<SiteSettings>>({});
  const [saved, setSaved] = useState(false);
  const { admin } = useAuth();
  const readOnly = !canManageSettings(admin?.role);
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [pwMsg, setPwMsg] = useState("");

  useEffect(() => { api.get<SiteSettings>("/settings").then(setSettings); }, []);

  function set(patch: Partial<SiteSettings>) { setSettings((s) => ({ ...s, ...patch })); }

  async function save() {
    await api.patch("/settings", settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg("");
    try {
      await api.post("/auth/change-password", pw);
      setPwMsg("Password changed successfully.");
      setPw({ currentPassword: "", newPassword: "" });
    } catch (err: any) {
      setPwMsg(err.message);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-xl font-bold">Site Settings</h1>

      <GlassCard className="p-6 space-y-4" hover={false}>
        <p className="text-xs uppercase tracking-wide muted">Branding</p>
        <Field label="Site Name" value={settings.site_name as string} onChange={(v) => set({ site_name: v })} disabled={readOnly} />
        <Field label="Parent Brand" value={settings.parent_brand as string} onChange={(v) => set({ parent_brand: v })} disabled={readOnly} />
        <Field label="Parent Brand Tagline" value={settings.parent_brand_tagline as string} onChange={(v) => set({ parent_brand_tagline: v })} disabled={readOnly} />
        <Field label="Hero Headline" value={settings.hero_headline as string} onChange={(v) => set({ hero_headline: v })} disabled={readOnly} />
        <Field label="Hero Subtext" value={settings.hero_subtext as string} onChange={(v) => set({ hero_subtext: v })} area disabled={readOnly} />
        <Field label="YouTube Channel URL" value={settings.youtube_channel_url as string} onChange={(v) => set({ youtube_channel_url: v })} disabled={readOnly} />
      </GlassCard>

      <GlassCard className="p-6 space-y-4" hover={false}>
        <p className="text-xs uppercase tracking-wide muted">Contact</p>
        <Field label="Contact Email" value={settings.contact_email as string} onChange={(v) => set({ contact_email: v })} disabled={readOnly} />
        <Field label="Phone Number" value={settings.contact_phone as string} onChange={(v) => set({ contact_phone: v })} disabled={readOnly} />
        <Field label="WhatsApp Number (with country code, no +)" value={settings.whatsapp_number as string} onChange={(v) => set({ whatsapp_number: v })} disabled={readOnly} />
        <Field label="WhatsApp Default Message" value={settings.whatsapp_default_message as string} onChange={(v) => set({ whatsapp_default_message: v })} area disabled={readOnly} />
      </GlassCard>

      {!readOnly && <button onClick={save} className="btn-primary !py-2 !px-5 text-sm">{saved ? "Saved ✓" : "Save Settings"}</button>}
      {readOnly && <p className="text-xs muted">Your role can view settings but not edit them.</p>}

      <GlassCard className="p-6 space-y-3" hover={false}>
        <p className="text-xs uppercase tracking-wide muted">Change Admin Password</p>
        <form onSubmit={changePassword} className="space-y-3">
          <input type="password" placeholder="Current password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
          <input type="password" placeholder="New password (min 8 chars)" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
          {pwMsg && <p className="text-xs muted">{pwMsg}</p>}
          <button className="btn-secondary !py-2 !px-4 text-sm">Change Password</button>
        </form>
      </GlassCard>
    </div>
  );
}

function Field({ label, value, onChange, area, disabled }: { label: string; value?: string; onChange: (v: string) => void; area?: boolean; disabled?: boolean }) {
  return (
    <div>
      <label className="text-xs muted block mb-1">{label}</label>
      {area ? (
        <textarea disabled={disabled} rows={2} value={value || ""} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm disabled:opacity-50" />
      ) : (
        <input disabled={disabled} value={value || ""} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm disabled:opacity-50" />
      )}
    </div>
  );
}
