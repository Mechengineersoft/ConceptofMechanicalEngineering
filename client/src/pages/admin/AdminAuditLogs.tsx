import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import GlassCard from "../../components/GlassCard";

interface AuditLog { id: number; adminName: string; action: string; resource: string; resourceId?: number; createdAt: string; }

export default function AdminAuditLogs() {
  const [rows, setRows] = useState<AuditLog[]>([]);
  useEffect(() => { api.get<AuditLog[]>("/audit-logs").then(setRows); }, []);

  return (
    <div>
      <h1 className="text-xl font-bold mb-5">Audit Logs</h1>
      <GlassCard className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead><tr className="text-left border-b border-white/10"><th className="px-4 py-3 muted">Admin</th><th className="px-4 py-3 muted">Action</th><th className="px-4 py-3 muted">Resource</th><th className="px-4 py-3 muted">When</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-white/5 hover:bg-white/5">
                <td className="px-4 py-3">{r.adminName}</td>
                <td className="px-4 py-3 capitalize">{r.action.replace(/_/g, " ")}</td>
                <td className="px-4 py-3 muted">{r.resource}{r.resourceId ? ` #${r.resourceId}` : ""}</td>
                <td className="px-4 py-3 muted text-xs">{new Date(r.createdAt).toLocaleString()}</td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={4} className="px-4 py-10 text-center muted">No activity logged yet.</td></tr>}
          </tbody>
        </table>
      </GlassCard>
    </div>
  );
}
