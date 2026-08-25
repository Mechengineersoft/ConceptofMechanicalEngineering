import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { ContentGap } from "../../lib/types";
import GlassCard from "../../components/GlassCard";
import { useNavigate } from "react-router-dom";

export default function AdminContentGaps() {
  const [rows, setRows] = useState<ContentGap[]>([]);
  const navigate = useNavigate();

  async function load() { setRows(await api.get<ContentGap[]>("/chat/content-gaps")); }
  useEffect(() => { load(); }, []);

  async function markReviewed(id: number) { await api.patch(`/chat/content-gaps/${id}`, { status: "reviewed" }); load(); }
  async function ignore(id: number) { await api.patch(`/chat/content-gaps/${id}`, { status: "ignored" }); load(); }

  return (
    <div>
      <h1 className="text-xl font-bold mb-2">Content Gaps</h1>
      <p className="muted text-sm mb-5">Questions students asked that the chatbot couldn't answer from published lessons — a ready-made list of what to write next.</p>
      <GlassCard className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead><tr className="text-left border-b border-white/10"><th className="px-4 py-3 muted">Question</th><th className="px-4 py-3 muted">Asked</th><th className="px-4 py-3 muted">Status</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-white/5 hover:bg-white/5">
                <td className="px-4 py-3">{r.question}</td>
                <td className="px-4 py-3 muted">×{r.count}</td>
                <td className="px-4 py-3"><span className="badge !text-[10px]">{r.status}</span></td>
                <td className="px-4 py-3 text-right whitespace-nowrap space-x-3">
                  <button onClick={() => navigate("/admin/lessons")} className="text-accent-cyan text-xs hover:underline">Create Lesson</button>
                  <button onClick={() => markReviewed(r.id)} className="text-emerald-400 text-xs hover:underline">Reviewed</button>
                  <button onClick={() => ignore(r.id)} className="muted text-xs hover:underline">Ignore</button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={4} className="px-4 py-10 text-center muted">No unanswered questions yet — nice!</td></tr>}
          </tbody>
        </table>
      </GlassCard>
    </div>
  );
}
