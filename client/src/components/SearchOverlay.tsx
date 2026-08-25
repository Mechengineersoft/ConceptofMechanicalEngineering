import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { track } from "../lib/analytics";
import { useFocusTrap } from "../lib/useFocusTrap";

interface Result { type: string; title: string; excerpt?: string; url: string; }

export default function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const navigate = useNavigate();
  const trapRef = useFocusTrap(open, onClose);

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onClose();
        (document.activeElement as HTMLElement)?.blur();
        setTimeout(() => document.getElementById("global-search-input")?.focus(), 50);
      }
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  useEffect(() => {
    if (!q || q.length < 2) return setResults([]);
    const t = setTimeout(() => {
      api.get<Result[]>(`/search?q=${encodeURIComponent(q)}`).then((r) => { setResults(r); track("search_performed", { query: q, resultCount: r.length }); }).catch(() => setResults([]));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-4 pt-24" onClick={onClose} role="dialog" aria-modal="true" aria-label="Search">
      <div ref={trapRef} className="glass w-full max-w-xl p-4 depth-3" onClick={(e) => e.stopPropagation()}>
        <input
          id="global-search-input"
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search subjects, topics, formulas, concepts..."
          className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-lg outline-none focus:border-accent/50"
        />
        <div className="mt-3 max-h-96 overflow-y-auto space-y-1">
          {results.map((r, i) => (
            <button
              key={i}
              onClick={() => { navigate(r.url); onClose(); }}
              className="w-full text-left rounded-xl px-3 py-2 hover:bg-white/5 flex flex-col"
            >
              <span className="text-xs uppercase tracking-wide text-accent-cyan">{r.type}</span>
              <span className="font-medium">{r.title}</span>
              {r.excerpt && <span className="text-xs muted line-clamp-1">{r.excerpt}</span>}
            </button>
          ))}
          {q.length >= 2 && results.length === 0 && <p className="muted text-sm px-3 py-4">No results yet — try a different term.</p>}
        </div>
      </div>
    </div>
  );
}
