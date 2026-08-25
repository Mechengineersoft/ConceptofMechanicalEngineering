import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import GlassCard from "../../components/GlassCard";
import { useAuth } from "../../context/AuthContext";

interface AdminUser { id: number; name: string; email: string; role: string; }

export default function AdminUsers() {
  const { admin } = useAuth();
  const [rows, setRows] = useState<AdminUser[]>([]);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "editor" });
  const [error, setError] = useState("");

  async function load() { setRows(await api.get<AdminUser[]>("/admin-users")); }
  useEffect(() => { load(); }, []);

  async function create() {
    setError("");
    try {
      await api.post("/admin-users", form);
      setForm({ name: "", email: "", password: "", role: "editor" });
      setCreating(false);
      load();
    } catch (e: any) { setError(e.message); }
  }

  async function updateRole(id: number, role: string) { await api.patch(`/admin-users/${id}`, { role }); load(); }
  async function remove(id: number) { if (confirm("Remove this admin?")) { await api.delete(`/admin-users/${id}`); load(); } }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold">Admin Users</h1>
        <button onClick={() => setCreating(true)} className="btn-primary !px-4 !py-2 text-sm">+ Add Admin</button>
      </div>

      {creating && (
        <GlassCard className="p-6 mb-6" hover={false}>
          <div className="grid sm:grid-cols-2 gap-3">
            <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
            <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
            <input placeholder="Password (min 8 chars)" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm">
              <option value="super_admin">Super Admin</option>
              <option value="content_admin">Content Admin</option>
              <option value="editor">Editor</option>
              <option value="support">Support</option>
            </select>
          </div>
          {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
          <div className="flex gap-3 mt-4">
            <button onClick={create} className="btn-primary !py-2 !px-4 text-sm">Create</button>
            <button onClick={() => setCreating(false)} className="btn-secondary !py-2 !px-4 text-sm">Cancel</button>
          </div>
        </GlassCard>
      )}

      <GlassCard className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead><tr className="text-left border-b border-white/10"><th className="px-4 py-3 muted">Name</th><th className="px-4 py-3 muted">Email</th><th className="px-4 py-3 muted">Role</th><th></th></tr></thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id} className="border-b border-white/5 hover:bg-white/5">
                <td className="px-4 py-3">{u.name}</td>
                <td className="px-4 py-3 muted">{u.email}</td>
                <td className="px-4 py-3">
                  <select value={u.role} onChange={(e) => updateRole(u.id, e.target.value)} className="rounded-lg bg-white/5 border border-white/10 px-2 py-1 text-xs">
                    <option value="super_admin">Super Admin</option>
                    <option value="content_admin">Content Admin</option>
                    <option value="editor">Editor</option>
                    <option value="support">Support</option>
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  {u.id !== admin?.id && <button onClick={() => remove(u.id)} className="text-red-400 text-xs hover:underline">Remove</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>
    </div>
  );
}
