import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import GlassCard from "../../components/GlassCard";

interface Notification {
  id: number; type: string; subject: string; heading?: string; message: string;
  buttonText?: string; buttonUrl?: string; recipientFilter: string[]; status: string; sentAt?: string;
}

const PREFERENCES = [
  "new_study_material", "new_youtube_lectures", "new_subjects",
  "exam_viva_resources", "future_batches", "announcements",
];

export default function AdminNotifications() {
  const [rows, setRows] = useState<Notification[]>([]);
  const [draft, setDraft] = useState<Partial<Notification>>({ type: "announcement", recipientFilter: [] });
  const [estimate, setEstimate] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);

  async function load() { setRows(await api.get<Notification[]>("/notifications")); }
  useEffect(() => { load(); }, []);

  async function saveDraft() {
    if (!draft.subject || !draft.message) return alert("Subject and message are required.");
    await api.post("/notifications", draft);
    setDraft({ type: "announcement", recipientFilter: [] });
    setCreating(false);
    load();
  }

  async function checkEstimate(id: number) {
    const res = await api.get<{ estimatedRecipients: number }>(`/notifications/${id}/estimate`);
    setEstimate(res.estimatedRecipients);
  }

  async function send(id: number) {
    if (!confirm("Send this notification to all matching active subscribers now? This cannot be undone.")) return;
    const res = await api.post<{ sent: number; total: number }>(`/notifications/${id}/send`, {});
    alert(`Sent to ${res.sent} of ${res.total} recipients.`);
    load();
  }

  async function remove(id: number) { await api.delete(`/notifications/${id}`); load(); }

  function togglePref(key: string) {
    setDraft((d) => {
      const current = d.recipientFilter || [];
      return { ...d, recipientFilter: current.includes(key) ? current.filter((k) => k !== key) : [...current, key] };
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold">Notifications</h1>
        <button onClick={() => setCreating(true)} className="btn-primary !px-4 !py-2 text-sm">+ New Notification</button>
      </div>

      {creating && (
        <GlassCard className="p-6 mb-6" hover={false}>
          <p className="font-semibold mb-3">Compose Notification</p>
          <div className="space-y-3">
            <input placeholder="Subject line (email subject)" value={draft.subject || ""} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
            <input placeholder="Heading (shown in email body)" value={draft.heading || ""} onChange={(e) => setDraft({ ...draft, heading: e.target.value })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
            <textarea placeholder="Message" rows={3} value={draft.message || ""} onChange={(e) => setDraft({ ...draft, message: e.target.value })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Button text (optional)" value={draft.buttonText || ""} onChange={(e) => setDraft({ ...draft, buttonText: e.target.value })} className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              <input placeholder="Button URL (optional)" value={draft.buttonUrl || ""} onChange={(e) => setDraft({ ...draft, buttonUrl: e.target.value })} className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
            </div>
            <div>
              <p className="text-xs muted mb-1">Send to subscribers who opted into (leave empty = everyone):</p>
              <div className="flex flex-wrap gap-2">
                {PREFERENCES.map((p) => (
                  <button key={p} onClick={() => togglePref(p)} className={`badge !text-[10px] ${(draft.recipientFilter || []).includes(p) ? "!text-accent-cyan" : ""}`}>{p}</button>
                ))}
              </div>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={saveDraft} className="btn-primary !py-2 !px-4 text-sm">Save as Draft</button>
            <button onClick={() => setCreating(false)} className="btn-secondary !py-2 !px-4 text-sm">Cancel</button>
          </div>
        </GlassCard>
      )}

      <GlassCard className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead><tr className="text-left border-b border-white/10"><th className="px-4 py-3 muted">Subject</th><th className="px-4 py-3 muted">Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((n) => (
              <tr key={n.id} className="border-b border-white/5 hover:bg-white/5">
                <td className="px-4 py-3">{n.subject}</td>
                <td className="px-4 py-3"><span className="badge !text-[10px]">{n.status}</span>{estimate !== null && <span className="ml-2 text-xs muted">~{estimate} recipients</span>}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap space-x-3">
                  <button onClick={() => checkEstimate(n.id)} className="text-accent-cyan text-xs hover:underline">Estimate</button>
                  {n.status !== "sent" && <button onClick={() => send(n.id)} className="text-emerald-400 text-xs hover:underline">Send Now</button>}
                  <button onClick={() => remove(n.id)} className="text-red-400 text-xs hover:underline">Delete</button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={3} className="px-4 py-10 text-center muted">No notifications yet.</td></tr>}
          </tbody>
        </table>
      </GlassCard>
    </div>
  );
}
