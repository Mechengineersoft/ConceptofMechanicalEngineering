import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import type { SiteSettings } from "../lib/types";

export default function FloatingButtons() {
  const [settings, setSettings] = useState<Partial<SiteSettings>>({});
  useEffect(() => { api.get<SiteSettings>("/settings").then(setSettings).catch(() => {}); }, []);

  const waNumber = settings.whatsapp_number as string;
  const waMessage = encodeURIComponent((settings.whatsapp_default_message as string) || "Hello, I would like to know more about upcoming batches/courses.");
  const phone = settings.contact_phone as string;

  return (
    <div className="fixed bottom-5 right-5 z-30 flex flex-col gap-3 items-end">
      {phone && (
        <a href={`tel:${phone}`} className="h-12 w-12 rounded-full glass flex items-center justify-center text-xl shadow-glass hover:scale-105 transition-transform" title="Call" aria-label="Call">
          📞
        </a>
      )}
      {waNumber && (
        <a
          href={`https://wa.me/${waNumber}?text=${waMessage}`}
          target="_blank"
          rel="noreferrer"
          className="h-12 w-12 rounded-full glass flex items-center justify-center text-xl shadow-glass hover:scale-105 transition-transform bg-emerald-500/20"
          title="WhatsApp"
          aria-label="WhatsApp"
        >
          💬
        </a>
      )}
    </div>
  );
}
