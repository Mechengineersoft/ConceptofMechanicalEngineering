import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import type { SiteSettings } from "../lib/types";

export default function Footer() {
  const [settings, setSettings] = useState<Partial<SiteSettings>>({});
  useEffect(() => { api.get<SiteSettings>("/settings").then(setSettings).catch(() => {}); }, []);

  return (
    <footer className="mt-24 border-t border-white/5 blueprint-grid">
      <div className="mx-auto max-w-6xl px-6 py-14 grid gap-10 md:grid-cols-4">
        <div>
          <h3 className="font-extrabold text-gradient">{settings.site_name || "Concept of Mechanical Engineering by S M"}</h3>
          <p className="muted text-sm mt-2">{settings.parent_brand_tagline || "An educational initiative by Mech Engineer Soft"}</p>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-sm uppercase tracking-wide muted">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/study" className="hover:text-accent-cyan">Study</Link></li>
            <li><Link to="/youtube" className="hover:text-accent-cyan">YouTube</Link></li>
            <li><Link to="/about" className="hover:text-accent-cyan">About</Link></li>
            <li><Link to="/contact" className="hover:text-accent-cyan">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-sm uppercase tracking-wide muted">Legal</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/privacy" className="hover:text-accent-cyan">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-accent-cyan">Terms</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-sm uppercase tracking-wide muted">Connect</h4>
          <ul className="space-y-2 text-sm">
            <li><a href={settings.youtube_channel_url as string} target="_blank" rel="noreferrer" className="hover:text-accent-cyan">YouTube Channel</a></li>
            {settings.whatsapp_number ? <li><a href={`https://wa.me/${settings.whatsapp_number}`} target="_blank" rel="noreferrer" className="hover:text-accent-cyan">WhatsApp</a></li> : null}
          </ul>
        </div>
      </div>
      <div className="text-center text-xs muted pb-8">© {new Date().getFullYear()} {settings.site_name || "Concept of Mechanical Engineering by S M"}. All rights reserved.</div>
    </footer>
  );
}
