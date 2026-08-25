import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../lib/api";
import type { Lesson, Subject } from "../../lib/types";
import GlassCard from "../../components/GlassCard";
import { canWrite, canDelete } from "../../lib/permissions";
import { useAuth } from "../../context/AuthContext";

export default function AdminLessons() {
  const { admin } = useAuth();
  const allowWrite = canWrite(admin?.role);
  const allowDelete = canDelete(admin?.role);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const navigate = useNavigate();

  async function load() {
    const [l, s] = await Promise.all([api.get<Lesson[]>("/lessons"), api.get<Subject[]>("/subjects")]);
    setLessons(l);
    setSubjects(s);
  }
  useEffect(() => { load(); }, []);

  async function createLesson() {
    if (!subjects.length) { alert("Create a Subject first."); return; }
    const lesson = await api.post<Lesson>("/lessons", { title: "Untitled Lesson", subjectId: subjects[0].id });
    navigate(`/admin/lessons/${lesson.id}`);
  }

  async function publish(id: number) { await api.post(`/lessons/${id}/publish`); load(); }
  async function unpublish(id: number) { await api.post(`/lessons/${id}/unpublish`); load(); }
  async function duplicate(id: number) { await api.post(`/lessons/${id}/duplicate`); load(); }
  async function remove(id: number) { if (confirm("Delete this lesson permanently?")) { await api.delete(`/lessons/${id}`); load(); } }

  function toggleSelect(id: number) {
    setSelected((s) => { const next = new Set(s); next.has(id) ? next.delete(id) : next.add(id); return next; });
  }
  function toggleSelectAll(ids: number[]) {
    setSelected((s) => (s.size === ids.length ? new Set() : new Set(ids)));
  }

  async function bulkAction(action: string) {
    if (!selected.size) return;
    if (action === "delete" && !confirm(`Permanently delete ${selected.size} lesson(s)?`)) return;
    await api.post("/lessons/bulk", { ids: Array.from(selected), action });
    setSelected(new Set());
    load();
  }

  const filtered = statusFilter ? lessons.filter((l) => l.status === statusFilter) : lessons;
  const subjectName = (id: number) => subjects.find((s) => s.id === id)?.name || "—";

  return (
    <div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <h1 className="text-xl font-bold">Lessons</h1>
        <div className="flex items-center gap-3">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-full bg-white/5 border border-white/10 px-3 py-2 text-xs">
            <option value="">All statuses</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="scheduled">Scheduled</option>
            <option value="archived">Archived</option>
          </select>
          {allowWrite && <button onClick={createLesson} className="btn-primary !px-4 !py-2 text-sm">+ Add Lesson</button>}
        </div>
      </div>

      {allowDelete && selected.size > 0 && (
        <GlassCard className="p-3 mb-4 flex items-center gap-3 flex-wrap">
          <span className="text-sm font-medium">{selected.size} selected</span>
          <button onClick={() => bulkAction("publish")} className="badge !text-emerald-400">Publish</button>
          <button onClick={() => bulkAction("unpublish")} className="badge">Unpublish</button>
          <button onClick={() => bulkAction("archive")} className="badge">Archive</button>
          <button onClick={() => bulkAction("delete")} className="badge !text-red-400">Delete</button>
          <button onClick={() => setSelected(new Set())} className="badge">Clear</button>
        </GlassCard>
      )}

      <GlassCard className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b border-white/10">
              <th className="px-4 py-3"><input type="checkbox" checked={selected.size > 0 && selected.size === filtered.length} onChange={() => toggleSelectAll(filtered.map((l) => l.id))} /></th>
              <th className="px-4 py-3 muted font-medium">Title</th>
              <th className="px-4 py-3 muted font-medium">Subject</th>
              <th className="px-4 py-3 muted font-medium">Status</th>
              <th className="px-4 py-3 muted font-medium">Updated</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => (
              <tr key={l.id} className="border-b border-white/5 hover:bg-white/5">
                <td className="px-4 py-3"><input type="checkbox" checked={selected.has(l.id)} onChange={() => toggleSelect(l.id)} /></td>
                <td className="px-4 py-3"><Link to={`/admin/lessons/${l.id}`} className="font-medium hover:text-accent-cyan">{l.title}</Link></td>
                <td className="px-4 py-3 muted">{subjectName(l.subjectId)}</td>
                <td className="px-4 py-3">
                  <span className={`badge !text-[10px] ${l.status === "published" ? "!text-emerald-400" : ""}`}>{l.status}</span>
                </td>
                <td className="px-4 py-3 muted text-xs">{(l as any).updatedAt ? new Date((l as any).updatedAt).toLocaleDateString() : "—"}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap space-x-3">
                  {allowWrite && (l.status === "published" ? (
                    <button onClick={() => unpublish(l.id)} className="text-amber-400 text-xs hover:underline">Unpublish</button>
                  ) : (
                    <button onClick={() => publish(l.id)} className="text-emerald-400 text-xs hover:underline">Publish</button>
                  ))}
                  {allowWrite && <button onClick={() => duplicate(l.id)} className="text-accent-cyan text-xs hover:underline">Duplicate</button>}
                  {allowDelete && <button onClick={() => remove(l.id)} className="text-red-400 text-xs hover:underline">Delete</button>}
                  {!allowWrite && !allowDelete && <span className="text-xs muted">View only</span>}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-10 text-center muted">No lessons found.</td></tr>
            )}
          </tbody>
        </table>
      </GlassCard>
    </div>
  );
}
