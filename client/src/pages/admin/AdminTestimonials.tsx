import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import GlassCard from "../../components/GlassCard";

interface Testimonial { id: number; studentName: string; testimonialText: string; course?: string; consentGiven: boolean; published: boolean; }

export default function AdminTestimonials() {
  const [rows, setRows] = useState<Testimonial[]>([]);
  const [form, setForm] = useState({ studentName: "", testimonialText: "", course: "", consentGiven: false });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  async function load() { setRows(await api.get<Testimonial[]>("/testimonials")); }
  useEffect(() => { load(); }, []);

  async function create() {
    setError("");
    try {
      await api.post("/testimonials", form);
      setForm({ studentName: "", testimonialText: "", course: "", consentGiven: false });
      setCreating(false);
      load();
    } catch (e: any) { setError(e.message); }
  }

  async function togglePublish(id: number, published: boolean) { await api.patch(`/testimonials/${id}`, { published: !published }); load(); }
  async function remove(id: number) { if (confirm("Delete this testimonial?")) { await api.delete(`/testimonials/${id}`); load(); } }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold">Testimonials</h1>
        <button onClick={() => setCreating(true)} className="btn-primary !px-4 !py-2 text-sm">+ Add Testimonial</button>
      </div>
      <p className="muted text-sm mb-5">Only real, consented testimonials — never generate fake ones. Consent must be confirmed before saving.</p>

      {creating && (
        <GlassCard className="p-6 mb-6" hover={false}>
          <div className="space-y-3">
            <input placeholder="Student name" value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
            <input placeholder="Course (optional)" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
            <textarea placeholder="Testimonial text" rows={3} value={form.testimonialText} onChange={(e) => setForm({ ...form, testimonialText: e.target.value })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.consentGiven} onChange={(e) => setForm({ ...form, consentGiven: e.target.checked })} /> Student has given consent to publish this testimonial</label>
          </div>
          {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
          <div className="flex gap-3 mt-4">
            <button onClick={create} className="btn-primary !py-2 !px-4 text-sm">Save</button>
            <button onClick={() => setCreating(false)} className="btn-secondary !py-2 !px-4 text-sm">Cancel</button>
          </div>
        </GlassCard>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        {rows.map((t) => (
          <GlassCard key={t.id} className="p-5">
            <p className="text-sm italic">"{t.testimonialText}"</p>
            <p className="text-xs muted mt-2">— {t.studentName}{t.course ? `, ${t.course}` : ""}</p>
            <div className="flex items-center justify-between mt-3">
              <span className={`badge !text-[10px] ${t.published ? "!text-emerald-400" : ""}`}>{t.published ? "Published" : "Draft"}</span>
              <div className="space-x-3">
                <button onClick={() => togglePublish(t.id, t.published)} className="text-accent-cyan text-xs hover:underline">{t.published ? "Unpublish" : "Publish"}</button>
                <button onClick={() => remove(t.id)} className="text-red-400 text-xs hover:underline">Delete</button>
              </div>
            </div>
          </GlassCard>
        ))}
        {rows.length === 0 && <GlassCard className="p-8 text-center muted col-span-2">No testimonials yet.</GlassCard>}
      </div>
    </div>
  );
}
