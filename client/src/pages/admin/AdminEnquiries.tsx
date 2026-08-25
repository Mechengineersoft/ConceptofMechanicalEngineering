import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { Enquiry } from "../../lib/types";
import GlassCard from "../../components/GlassCard";

const STATUSES = ["new", "read", "contacted", "in_progress", "resolved", "archived"];

export default function AdminEnquiries() {
  const [rows, setRows] = useState<Enquiry[]>([]);
  const [active, setActive] = useState<Enquiry | null>(null);
  const [notes, setNotes] = useState("");

  async function load() { setRows(await api.get<Enquiry[]>("/enquiries")); }
  useEffect(() => { load(); }, []);

  async function updateStatus(id: number, status: string) {
    await api.patch(`/enquiries/${id}`, { status });
    load();
  }
  async function saveNotes() {
    if (!active) return;
    await api.patch(`/enquiries/${active.id}`, { internalNotes: notes });
    load();
  }

  return (
    <div>
      <h1 className="text-xl font-bold mb-5">Enquiries ({rows.length})</h1>
      <div className="grid md:grid-cols-[1fr_360px] gap-6">
        <GlassCard className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead><tr className="text-left border-b border-white/10"><th className="px-4 py-3 muted">Name</th><th className="px-4 py-3 muted">Subject Interest</th><th className="px-4 py-3 muted">Status</th><th className="px-4 py-3 muted">Date</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} onClick={() => { setActive(r); setNotes(r.internalNotes || ""); }} className={`border-b border-white/5 hover:bg-white/5 cursor-pointer ${active?.id === r.id ? "bg-white/10" : ""}`}>
                  <td className="px-4 py-3">{r.name}</td>
                  <td className="px-4 py-3 muted">{r.subjectOfInterest || "—"}</td>
                  <td className="px-4 py-3"><span className="badge !text-[10px]">{r.status}</span></td>
                  <td className="px-4 py-3 muted text-xs">{new Date(r.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan={4} className="px-4 py-10 text-center muted">No enquiries yet.</td></tr>}
            </tbody>
          </table>
        </GlassCard>

        {active && (
          <GlassCard className="p-5" hover={false}>
            <p className="font-semibold">{active.name}</p>
            <p className="muted text-xs mb-3">{active.email} {active.phone ? `· ${active.phone}` : ""}</p>
            <p className="text-sm mb-4">{active.message}</p>
            <label className="text-xs muted block mb-1">Status</label>
            <select value={active.status} onChange={(e) => updateStatus(active.id, e.target.value)} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm mb-3">
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <label className="text-xs muted block mb-1">Internal Notes</label>
            <textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm mb-3" />
            <button onClick={saveNotes} className="btn-primary !py-2 !px-4 text-sm">Save Notes</button>
          </GlassCard>
        )}
      </div>
    </div>
  );
}
