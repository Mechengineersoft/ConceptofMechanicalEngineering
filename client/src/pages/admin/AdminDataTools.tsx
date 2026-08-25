import React, { useState } from "react";
import { api } from "../../lib/api";
import GlassCard from "../../components/GlassCard";

export default function AdminDataTools() {
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<string>("");

  async function exportContent() {
    const url = api.uploadUrl("/export/content");
    window.open(url, "_blank");
  }

  async function handleImport(file: File) {
    setImporting(true);
    setResult("");
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const res = await api.post<{ created: Record<string, number>; note: string }>("/import/content", json);
      setResult(`Imported: ${JSON.stringify(res.created)}. ${res.note}`);
    } catch (e: any) {
      setResult(`Import failed: ${e.message}`);
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-xl font-bold">Export / Import Content</h1>

      <GlassCard className="p-6" hover={false}>
        <p className="font-semibold mb-1">Export</p>
        <p className="muted text-sm mb-4">Download the full study hierarchy (categories, programs, subjects, units, topics, subtopics, lessons and their content blocks) as JSON. Subscribers and enquiries are never included.</p>
        <button onClick={exportContent} className="btn-primary !py-2 !px-4 text-sm">Download JSON Export</button>
      </GlassCard>

      <GlassCard className="p-6" hover={false}>
        <p className="font-semibold mb-1">Import</p>
        <p className="muted text-sm mb-4">
          Upload a JSON file shaped like <code>{"{ subjects: [{ name, programId, categoryId, units: [{ name, topics: [{ name, lessons: [...] }] }] }] }"}</code>.
          Everything imported is created as <strong>Draft</strong> — nothing goes live until you review and publish it.
        </p>
        <input
          type="file"
          accept="application/json"
          disabled={importing}
          onChange={(e) => e.target.files?.[0] && handleImport(e.target.files[0])}
          className="text-sm"
        />
        {result && <p className="text-xs muted mt-3">{result}</p>}
      </GlassCard>
    </div>
  );
}
