import React, { useEffect, useState } from "react";
import { api } from "../lib/api";

// Self-hosted math captcha — no external service/API key required.
// Parent forms read `token` + `answer` from this component's onReady callback
// and include them in their submit payload as captchaToken / captchaAnswer.
export default function MathCaptcha({ onReady }: { onReady: (data: { token: string; answer: string }) => void }) {
  const [question, setQuestion] = useState("");
  const [token, setToken] = useState("");
  const [answer, setAnswer] = useState("");

  async function loadChallenge() {
    const res = await api.get<{ question: string; token: string }>("/captcha/challenge");
    setQuestion(res.question);
    setToken(res.token);
    setAnswer("");
  }

  useEffect(() => { loadChallenge(); }, []);
  useEffect(() => { onReady({ token, answer }); }, [token, answer]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm muted whitespace-nowrap">{question || "Loading…"}</span>
      <input
        type="number"
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        placeholder="Answer"
        className="w-24 rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none focus:border-accent/50"
        aria-label="Captcha answer"
      />
      <button type="button" onClick={loadChallenge} className="text-xs text-accent-cyan hover:underline" aria-label="Refresh captcha">↻</button>
    </div>
  );
}
