import React, { useEffect, useRef, useState } from "react";
import { api } from "../../lib/api";

interface MediaItem { id: number; filename: string; url: string; mimeType: string; size: number; }

export default function AdminMedia() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function load() { setItems(await api.get<MediaItem[]>("/media")); }
  useEffect(() => { load(); }, []);

  async function upload(file: File) {
    setUploading(true);
    const form = new FormData();
    form.append("file", file);
    try {
      await api.post("/media/upload", form);
      load();
    } catch (e: any) {
      alert(e.message);
    } finally {
      setUploading(false);
    }
  }

  async function remove(id: number) {
    if (confirm("Delete this file?")) { await api.delete(`/media/${id}`); load(); }
  }

  function copyUrl(url: string) {
    const full = api.uploadUrl("").replace("/api", "") + url;
    navigator.clipboard?.writeText(full);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold">Media Library</h1>
        <div>
          <input ref={fileRef} type="file" accept="image/*,application/pdf" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          <button onClick={() => fileRef.current?.click()} className="btn-primary !px-4 !py-2 text-sm" disabled={uploading}>{uploading ? "Uploading…" : "+ Upload File"}</button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
        {items.map((m) => (
          <div key={m.id} className="glass-card p-3">
            {m.mimeType?.startsWith("image/") ? (
              <img src={api.uploadUrl("").replace("/api", "") + m.url} alt={m.filename} className="w-full aspect-square object-cover rounded-lg mb-2" />
            ) : (
              <div className="w-full aspect-square flex items-center justify-center rounded-lg bg-white/5 mb-2 text-2xl">📄</div>
            )}
            <p className="text-[10px] muted truncate">{m.filename}</p>
            <div className="flex justify-between mt-1">
              <button onClick={() => copyUrl(m.url)} className="text-[10px] text-accent-cyan hover:underline">Copy URL</button>
              <button onClick={() => remove(m.id)} className="text-[10px] text-red-400 hover:underline">Delete</button>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="muted text-sm col-span-full py-10 text-center">No media uploaded yet.</p>}
      </div>
    </div>
  );
}
