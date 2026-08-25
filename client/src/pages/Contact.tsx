import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import type { SiteSettings } from "../lib/types";
import GlassCard from "../components/GlassCard";
import { track } from "../lib/analytics";
import MathCaptcha from "../components/MathCaptcha";
import { useSeo } from "../lib/useSeo";

export default function Contact() {
  useSeo({ title: "Contact", description: "Get in touch or ask about upcoming batches." });
  const [settings, setSettings] = useState<Partial<SiteSettings>>({});
  const [form, setForm] = useState({
    name: "", email: "", phone: "", whatsapp: "", personType: "student",
    subjectOfInterest: "", message: "", preferredContact: "email", honeypot: "",
  });
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [captcha, setCaptcha] = useState({ token: "", answer: "" });

  useEffect(() => { api.get<SiteSettings>("/settings").then(setSettings).catch(() => {}); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      await api.post("/enquiries", { ...form, captchaToken: captcha.token, captchaAnswer: captcha.answer });
      track("contact_submitted", { subjectOfInterest: form.subjectOfInterest });
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-5 md:px-6 py-14">
      <h1 className="text-3xl font-extrabold mb-2">Contact</h1>
      <p className="muted mb-10">Have a question, or want to know about upcoming batches? Reach out below.</p>

      <div className="grid md:grid-cols-2 gap-8">
        <GlassCard className="p-6 md:p-8">
          {status === "done" ? (
            <p className="text-emerald-400 font-medium">Thanks — your enquiry has been received. We'll get back to you shortly.</p>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm outline-none focus:border-accent/50" />
              <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm outline-none focus:border-accent/50" />
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm outline-none focus:border-accent/50" />
                <input placeholder="WhatsApp" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm outline-none focus:border-accent/50" />
              </div>
              <select value={form.personType} onChange={(e) => setForm({ ...form, personType: e.target.value })} className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm outline-none focus:border-accent/50">
                <option value="student">Student</option>
                <option value="professional">Professional</option>
              </select>
              <input placeholder="Subject of interest" value={form.subjectOfInterest} onChange={(e) => setForm({ ...form, subjectOfInterest: e.target.value })} className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm outline-none focus:border-accent/50" />
              <textarea required placeholder="Message" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm outline-none focus:border-accent/50" />
              {/* honeypot spam trap — hidden from real users */}
              <input type="text" tabIndex={-1} autoComplete="off" value={form.honeypot} onChange={(e) => setForm({ ...form, honeypot: e.target.value })} className="hidden" aria-hidden="true" />
              {settings.captcha_enabled ? <MathCaptcha onReady={setCaptcha} /> : null}
              <button className="btn-primary w-full" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Submit Enquiry"}</button>
              {status === "error" && <p className="text-red-400 text-sm">Something went wrong — please try again.</p>}
            </form>
          )}
        </GlassCard>

        <div className="space-y-4">
          <GlassCard className="p-6">
            <p className="font-semibold mb-1">📧 Email</p>
            <p className="muted text-sm">{settings.contact_email || "--------"}</p>
          </GlassCard>
          {settings.contact_phone ? (
            <GlassCard className="p-6">
              <p className="font-semibold mb-1">📞 Phone</p>
              <a href={`tel:${settings.contact_phone}`} className="text-accent-cyan text-sm">{settings.contact_phone as string}</a>
            </GlassCard>
          ) : null}
          {settings.whatsapp_number ? (
            <GlassCard className="p-6">
              <p className="font-semibold mb-1">💬 WhatsApp</p>
              <a href={`https://wa.me/${settings.whatsapp_number}`} target="_blank" rel="noreferrer" className="text-accent-cyan text-sm">Message on WhatsApp →</a>
            </GlassCard>
          ) : null}
        </div>
      </div>
    </div>
  );
}
