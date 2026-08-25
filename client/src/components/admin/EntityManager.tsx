import React, { useEffect, useState, useRef } from "react";
import { api } from "../../lib/api";
import GlassCard from "../GlassCard";
import { useFocusTrap } from "../../lib/useFocusTrap";
import { canWrite, canDelete } from "../../lib/permissions";
import { useAuth } from "../../context/AuthContext";

export interface FieldConfig {
  key: string;
  label: string;
  type?: "text" | "textarea" | "number" | "checkbox" | "select";
  options?: { value: string | number; label: string }[];
  required?: boolean;
}

export interface EntityManagerConfig {
  title: string;
  endpoint: string;
  fields: FieldConfig[];
  columns: string[];
  extraQuery?: string;
  orderable?: boolean; // enables drag-and-drop reordering by `order` field
  duplicable?: boolean; // shows a Duplicate action calling POST `${endpoint}/:id/duplicate`
}

export default function EntityManager({ config }: { config: EntityManagerConfig }) {
  const { admin } = useAuth();
  const allowWrite = canWrite(admin?.role);
  const allowDelete = canDelete(admin?.role);
  const [rows, setRows] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const dragIndex = useRef<number | null>(null);
  const formTrapRef = useFocusTrap(showForm, () => setShowForm(false));
  const deleteTrapRef = useFocusTrap(confirmDeleteId !== null, () => setConfirmDeleteId(null));

  async function load() {
    const data = await api.get<any[]>(`${config.endpoint}${config.extraQuery || ""}`);
    setRows(config.orderable ? [...data].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)) : data);
  }

  useEffect(() => { load(); setSelected(new Set()); }, [config.endpoint, config.extraQuery]);

  function openNew() {
    const blank: Record<string, unknown> = {};
    config.fields.forEach((f) => { blank[f.key] = f.type === "checkbox" ? false : ""; });
    setEditing(blank);
    setShowForm(true);
  }

  function openEdit(row: any) {
    setEditing({ ...row });
    setShowForm(true);
  }

  async function save() {
    setError("");
    try {
      if (editing.id) {
        await api.patch(`${config.endpoint}/${editing.id}`, editing);
      } else {
        await api.post(config.endpoint, editing);
      }
      setShowForm(false);
      setEditing(null);
      load();
    } catch (e: any) {
      setError(e.message || "Save failed.");
    }
  }

  async function remove(id: number) {
    await api.delete(`${config.endpoint}/${id}`);
    setConfirmDeleteId(null);
    load();
  }

  async function duplicate(id: number) {
    await api.post(`${config.endpoint}/${id}/duplicate`, {});
    load();
  }

  async function bulkDelete() {
    if (!selected.size) return;
    if (!confirm(`Delete ${selected.size} item(s)? This cannot be undone.`)) return;
    for (const id of selected) await api.delete(`${config.endpoint}/${id}`);
    setSelected(new Set());
    load();
  }

  function toggleSelect(id: number) {
    setSelected((s) => { const next = new Set(s); next.has(id) ? next.delete(id) : next.add(id); return next; });
  }
  function toggleSelectAll() {
    setSelected((s) => (s.size === rows.length ? new Set() : new Set(rows.map((r) => r.id))));
  }

  async function reorderTo(fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex) return;
    const newRows = [...rows];
    const [moved] = newRows.splice(fromIndex, 1);
    newRows.splice(toIndex, 0, moved);
    setRows(newRows);
    await Promise.all(newRows.map((r, i) => api.patch(`${config.endpoint}/${r.id}`, { order: i })));
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <h1 className="text-xl font-bold">{config.title}</h1>
        <div className="flex items-center gap-3">
          {allowDelete && selected.size > 0 && (
            <button onClick={bulkDelete} className="badge !text-red-400">Delete {selected.size} selected</button>
          )}
          {allowWrite && <button onClick={openNew} className="btn-primary !px-4 !py-2 text-sm">+ Add {config.title.replace(/s$/, "")}</button>}
        </div>
      </div>

      <GlassCard className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b border-white/10">
              <th className="px-4 py-3"><input type="checkbox" checked={rows.length > 0 && selected.size === rows.length} onChange={toggleSelectAll} /></th>
              {config.orderable && <th className="px-2 py-3"></th>}
              {config.columns.map((c) => <th key={c} className="px-4 py-3 muted font-medium capitalize">{c}</th>)}
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={row.id}
                draggable={config.orderable}
                onDragStart={() => { dragIndex.current = i; }}
                onDragOver={(e) => config.orderable && e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); if (dragIndex.current !== null) reorderTo(dragIndex.current, i); dragIndex.current = null; }}
                className={`border-b border-white/5 hover:bg-white/5 ${config.orderable ? "cursor-grab active:cursor-grabbing" : ""}`}
              >
                <td className="px-4 py-3"><input type="checkbox" checked={selected.has(row.id)} onChange={() => toggleSelect(row.id)} /></td>
                {config.orderable && <td className="px-2 py-3 muted" title="Drag to reorder">⠿</td>}
                {config.columns.map((c) => (
                  <td key={c} className="px-4 py-3">
                    {typeof row[c] === "boolean" ? (row[c] ? "✅" : "—") : String(row[c] ?? "")}
                  </td>
                ))}
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  {allowWrite && <button onClick={() => openEdit(row)} className="text-accent-cyan text-xs mr-3 hover:underline">Edit</button>}
                  {allowWrite && config.duplicable && <button onClick={() => duplicate(row.id)} className="text-accent-cyan text-xs mr-3 hover:underline">Duplicate</button>}
                  {allowDelete && <button onClick={() => setConfirmDeleteId(row.id)} className="text-red-400 text-xs hover:underline">Delete</button>}
                  {!allowWrite && !allowDelete && <span className="text-xs muted">View only</span>}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={config.columns.length + (config.orderable ? 3 : 2)} className="px-4 py-10 text-center muted">No {config.title.toLowerCase()} yet. Click "+ Add" to create your first one.</td></tr>
            )}
          </tbody>
        </table>
      </GlassCard>

      {showForm && editing && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <GlassCard ref={formTrapRef as any} className="p-6 w-full max-w-lg depth-3 max-h-[85vh] overflow-y-auto" hover={false} onClick={(e: any) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={`${editing.id ? "Edit" : "Add"} ${config.title}`}>
            <h2 className="font-bold mb-4">{editing.id ? "Edit" : "Add"} {config.title.replace(/s$/, "")}</h2>
            <div className="space-y-3">
              {config.fields.map((f) => (
                <div key={f.key}>
                  <label className="text-xs muted block mb-1">{f.label}{f.required ? " *" : ""}</label>
                  {f.type === "textarea" ? (
                    <textarea
                      rows={3}
                      value={editing[f.key] ?? ""}
                      onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })}
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none focus:border-accent/50"
                    />
                  ) : f.type === "checkbox" ? (
                    <input type="checkbox" checked={!!editing[f.key]} onChange={(e) => setEditing({ ...editing, [f.key]: e.target.checked })} className="h-4 w-4" />
                  ) : f.type === "select" ? (
                    <select value={editing[f.key] ?? ""} onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })} className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none focus:border-accent/50">
                      <option value="">Select…</option>
                      {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  ) : (
                    <input
                      type={f.type === "number" ? "number" : "text"}
                      value={editing[f.key] ?? ""}
                      onChange={(e) => setEditing({ ...editing, [f.key]: f.type === "number" ? Number(e.target.value) : e.target.value })}
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none focus:border-accent/50"
                    />
                  )}
                </div>
              ))}
            </div>
            {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
            <div className="flex gap-3 mt-5">
              <button onClick={save} className="btn-primary flex-1 !py-2 text-sm">Save</button>
              <button onClick={() => setShowForm(false)} className="btn-secondary flex-1 !py-2 text-sm">Cancel</button>
            </div>
          </GlassCard>
        </div>
      )}

      {confirmDeleteId !== null && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setConfirmDeleteId(null)}>
          <GlassCard ref={deleteTrapRef as any} className="p-6 w-full max-w-sm depth-3" hover={false} onClick={(e: any) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Confirm delete">
            <p className="font-semibold mb-2">Delete this item?</p>
            <p className="muted text-sm mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => remove(confirmDeleteId)} className="flex-1 rounded-full bg-red-500 hover:bg-red-600 text-white py-2 text-sm font-semibold">Delete</button>
              <button onClick={() => setConfirmDeleteId(null)} className="btn-secondary flex-1 !py-2 text-sm">Cancel</button>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
