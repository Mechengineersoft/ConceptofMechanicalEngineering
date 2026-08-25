import React from "react";
import { PERMISSIONS } from "../../lib/permissions";
import GlassCard from "../../components/GlassCard";
import { useAuth } from "../../context/AuthContext";

const ROLES: { key: "super_admin" | "content_admin" | "editor" | "support"; label: string }[] = [
  { key: "super_admin", label: "Super Admin" },
  { key: "content_admin", label: "Content Admin" },
  { key: "editor", label: "Editor" },
  { key: "support", label: "Support" },
];

export default function AdminPermissions() {
  const { admin } = useAuth();

  return (
    <div>
      <h1 className="text-xl font-bold mb-2">Roles & Permissions</h1>
      <p className="muted text-sm mb-6">
        Your current role: <span className="badge">{admin?.role}</span>. This matrix is enforced server-side —
        the UI hides actions you don't have permission for, but the API also rejects them directly.
      </p>

      <GlassCard className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b border-white/10">
              <th className="px-4 py-3 muted font-medium">Action</th>
              {ROLES.map((r) => <th key={r.key} className="px-4 py-3 muted font-medium text-center">{r.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {PERMISSIONS.map((row) => (
              <tr key={row.action} className="border-b border-white/5">
                <td className="px-4 py-3">{row.action}</td>
                {ROLES.map((r) => (
                  <td key={r.key} className="px-4 py-3 text-center">
                    {row[r.key] ? <span className="text-emerald-400">✅</span> : <span className="opacity-30">—</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>
    </div>
  );
}
