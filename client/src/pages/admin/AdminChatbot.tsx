import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { SiteSettings } from "../../lib/types";
import GlassCard from "../../components/GlassCard";
import { useAuth } from "../../context/AuthContext";
import { canManageSettings } from "../../lib/permissions";

export default function AdminChatbot() {
  const { admin } = useAuth();
  const readOnly = !canManageSettings(admin?.role);
  const [settings, setSettings] = useState<Partial<SiteSettings>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => { api.get<SiteSettings>("/settings").then(setSettings); }, []);
  function set(patch: Partial<SiteSettings>) { setSettings((s) => ({ ...s, ...patch })); }

  async function save() {
    await api.patch("/settings", settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-xl font-bold">Chatbot Settings</h1>
      <GlassCard className="p-6 space-y-4" hover={false}>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" disabled={readOnly} checked={!!settings.chatbot_enabled} onChange={(e) => set({ chatbot_enabled: e.target.checked })} />
          Chatbot enabled site-wide
        </label>
        <div>
          <label className="text-xs muted block mb-1">Bot Name</label>
          <input disabled={readOnly} value={(settings.chatbot_name as string) || ""} onChange={(e) => set({ chatbot_name: e.target.value })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm disabled:opacity-50" />
        </div>
        <div>
          <label className="text-xs muted block mb-1">Greeting Message</label>
          <textarea disabled={readOnly} rows={3} value={(settings.chatbot_greeting as string) || ""} onChange={(e) => set({ chatbot_greeting: e.target.value })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm disabled:opacity-50" />
        </div>
        {!readOnly && <button onClick={save} className="btn-primary !py-2 !px-5 text-sm">{saved ? "Saved ✓" : "Save"}</button>}
        {readOnly && <p className="text-xs muted">Your role can view chatbot settings but not edit them.</p>}
      </GlassCard>

      <GlassCard className="p-6" hover={false}>
        <p className="text-xs uppercase tracking-wide muted mb-2">AI Provider (server-side)</p>
        <p className="text-sm muted">
          The chatbot currently runs on the built-in <strong>demo</strong> provider — it answers using your own
          published lesson content with zero API cost. To connect a real AI provider (OpenAI, Anthropic, etc.),
          set <code>AI_PROVIDER</code> and <code>AI_API_KEY</code> in <code>server/.env</code> and implement the
          matching branch in <code>server/src/providers/ai/index.ts</code> — see the README for details.
        </p>
      </GlassCard>
    </div>
  );
}
