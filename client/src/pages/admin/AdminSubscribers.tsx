import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { Subscriber } from "../../lib/types";
import GlassCard from "../../components/GlassCard";

export default function AdminSubscribers() {
  const [rows, setRows] = useState<Subscriber[]>([]);
  const [q, setQ] = useState("");

  async function load() { setRows(await api.get<Subscriber[]>("/subscribers")); }
  useEffect(() => { load(); }, []);

  async function remove(id: number) { if (confirm("Delete this subscriber?")) { await api.delete(`/subscribers/${id}`); load(); } }

  function exportCsv() {
    const header = "name,email,phone,status,createdAt\n";
    const csv = header + rows.map((r) => [r.name || "", r.email, r.phone || "", r.status, r.createdAt].join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "subscribers.csv"; a.click();
  }

  const filtered = rows.filter((r) => r.email.toLowerCase().includes(q.toLowerCase()) || (r.name || "").toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <h1 className="text-xl font-bold">Subscribers ({rows.length})</h1>
        <div className="flex gap-3">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="rounded-full bg-white/5 border border-white/10 px-4 py-2 text-sm" />
          <button onClick={exportCsv} className="btn-secondary !px-4 !py-2 text-sm">Export CSV</button>
        </div>
      </div>
      <GlassCard className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead><tr className="text-left border-b border-white/10"><th className="px-4 py-3 muted">Name</th><th className="px-4 py-3 muted">Email</th><th className="px-4 py-3 muted">Status</th><th className="px-4 py-3 muted">Subscribed</th><th></th></tr></thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} className="border-b border-white/5 hover:bg-white/5">
                <td className="px-4 py-3">{r.name || "—"}</td>
                <td className="px-4 py-3">{r.email}</td>
                <td className="px-4 py-3"><span className="badge !text-[10px]">{r.status}</span></td>
                <td className="px-4 py-3 muted text-xs">{new Date(r.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3 text-right"><button onClick={() => remove(r.id)} className="text-red-400 text-xs hover:underline">Delete</button></td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center muted">No subscribers yet.</td></tr>}
          </tbody>
        </table>
      </GlassCard>
    </div>
  );
}
