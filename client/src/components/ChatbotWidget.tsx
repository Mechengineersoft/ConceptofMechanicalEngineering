import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { track } from "../lib/analytics";
import type { SiteSettings } from "../lib/types";

interface Message {
  role: "user" | "assistant";
  content: string;
  sourceLabel?: string | null;
  sourceUrl?: string | null;
}

const QUICK_ACTIONS = [
  "Find a topic",
  "Explain a concept",
  "Find a YouTube lecture",
  "Help me prepare for viva",
];

export default function ChatbotWidget({ lessonContextId }: { lessonContextId?: number }) {
  const [open, setOpen] = useState(false);
  const trackedOpenRef = React.useRef(false);
  const [settings, setSettings] = useState<Partial<SiteSettings>>({});
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionToken, setSessionToken] = useState<string | undefined>(undefined);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get<SiteSettings>("/settings").then(setSettings).catch(() => {});
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [open]);

  if (settings.chatbot_enabled === false) return null;

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    track("chatbot_question", { question: trimmed });
    setMessages((m) => [...m, { role: "user", content: trimmed }]);
    setInput("");
    setLoading(true);
    try {
      const res = await api.post<{ reply: string; sessionToken: string; sourceLabel?: string; sourceUrl?: string }>(
        "/chat/ask",
        { message: trimmed, sessionToken, lessonContextId }
      );
      setSessionToken(res.sessionToken);
      setMessages((m) => [
        ...m,
        { role: "assistant", content: res.reply, sourceLabel: res.sourceLabel, sourceUrl: res.sourceUrl },
      ]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "Sorry, something went wrong reaching the assistant. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={() => { setOpen((o) => { const next = !o; if (next && !trackedOpenRef.current) { track("chatbot_opened"); trackedOpenRef.current = true; } return next; }); }}
        aria-label={`Ask ${settings.chatbot_name || "Concept Assistant"}`}
        className="fixed bottom-24 right-5 z-40 h-14 w-14 rounded-full glass glow-ring float-anim flex items-center justify-center text-2xl shadow-glow md:bottom-6"
        title={`Ask ${settings.chatbot_name || "Concept Assistant"}`}
      >
        🤖
      </button>

      {open && (
        <div role="dialog" aria-label={`${settings.chatbot_name || "Concept Assistant"} chat window`} className="fixed bottom-40 right-5 z-40 w-[92vw] max-w-sm glass depth-3 flex flex-col overflow-hidden md:bottom-24" style={{ height: "70vh", maxHeight: 560 }}>
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="text-xl">🤖</span>
              <div>
                <p className="font-semibold text-sm">{settings.chatbot_name || "Concept Assistant"}</p>
                <p className="text-[11px] text-emerald-400">● Ready to help</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="muted hover:text-white" aria-label="Close chat">✕</button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-sm">
            {messages.length === 0 && (
              <div className="space-y-3">
                <div className="glass px-3 py-2 rounded-2xl rounded-tl-sm">
                  {settings.chatbot_greeting ||
                    "Hi! I'm your Concept Assistant. I can help you understand Mechanical Engineering concepts, find study material, explain topics, and guide you to relevant lectures."}
                </div>
                <div className="flex flex-wrap gap-2">
                  {QUICK_ACTIONS.map((qa) => (
                    <button key={qa} onClick={() => send(qa)} className="badge hover:border-accent/40 text-[11px]">
                      {qa}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] px-3 py-2 rounded-2xl whitespace-pre-line ${m.role === "user" ? "bg-gradient-to-br from-accent to-accent-cyan text-white rounded-tr-sm" : "glass rounded-tl-sm"}`}>
                  {m.content}
                  {m.sourceUrl && (
                    <button onClick={() => navigate(m.sourceUrl!)} className="block mt-2 text-xs underline text-accent-cyan">
                      Open Study Material →
                    </button>
                  )}
                </div>
              </div>
            ))}
            {loading && <div className="glass inline-block px-3 py-2 rounded-2xl text-xs muted">Thinking…</div>}
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="flex items-center gap-2 border-t border-white/10 p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a concept, e.g. 'What is a closed system?'"
              className="flex-1 rounded-full bg-white/5 border border-white/10 px-4 py-2 text-sm outline-none focus:border-accent/50"
              maxLength={800}
            />
            <button type="submit" className="btn-primary !px-4 !py-2 text-sm" disabled={loading}>Send</button>
          </form>
        </div>
      )}
    </>
  );
}
