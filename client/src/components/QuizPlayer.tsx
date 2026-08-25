import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { track } from "../lib/analytics";
import type { Quiz } from "../lib/types";

interface SubmitResult {
  score: number;
  total: number;
  percentage: number;
  review: { questionId: number; isCorrect: boolean; correctOptionIds: number[]; explanation?: string }[];
}

export default function QuizPlayer({ quizId }: { quizId: number }) {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [loading, setLoading] = useState(false);
  const startedRef = React.useRef(false);

  useEffect(() => {
    api.get<Quiz>(`/quizzes/${quizId}/full`).then(setQuiz).catch(() => {});
  }, [quizId]);

  if (!quiz) return null;
  if (!startedRef.current) { startedRef.current = true; track("quiz_started", { quizId }); }

  async function submit() {
    setLoading(true);
    try {
      const res = await api.post<SubmitResult>(`/quizzes/${quizId}/submit`, { answers });
      setResult(res);
      track("quiz_completed", { quizId, score: res.score, total: res.total });
    } finally {
      setLoading(false);
    }
  }

  function retry() {
    setAnswers({});
    setResult(null);
  }

  return (
    <div className="glass p-6 my-6">
      <p className="text-xs uppercase tracking-wide text-accent-cyan font-semibold mb-1">Quick Quiz</p>
      <h3 className="font-bold text-lg mb-4">{quiz.title}</h3>

      <div className="space-y-6">
        {(quiz.questions || []).map((q, qi) => {
          const review = result?.review.find((r) => r.questionId === q.id);
          return (
            <div key={q.id}>
              <p className="font-medium mb-2">{qi + 1}. {q.question}</p>
              <div className="space-y-2">
                {q.options.map((opt) => {
                  const selected = answers[q.id] === opt.id;
                  const showCorrect = result && review?.correctOptionIds.includes(opt.id);
                  const showWrong = result && selected && !review?.correctOptionIds.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      disabled={!!result}
                      onClick={() => setAnswers((a) => ({ ...a, [q.id]: opt.id }))}
                      className={`w-full text-left rounded-xl border px-4 py-2 text-sm transition-colors
                        ${selected ? "border-accent bg-accent/10" : "border-white/10 hover:bg-white/5"}
                        ${showCorrect ? "!border-emerald-400 !bg-emerald-400/10" : ""}
                        ${showWrong ? "!border-red-400 !bg-red-400/10" : ""}`}
                    >
                      {opt.text}
                    </button>
                  );
                })}
              </div>
              {result && q.explanation && <p className="text-xs muted mt-2">💡 {q.explanation}</p>}
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex items-center gap-3">
        {!result ? (
          <button onClick={submit} disabled={loading} className="btn-primary !px-5 !py-2 text-sm">
            {loading ? "Checking…" : "Submit Quiz"}
          </button>
        ) : (
          <>
            <span className="font-semibold">Score: {result.score}/{result.total} ({result.percentage}%)</span>
            <button onClick={retry} className="btn-secondary !px-5 !py-2 text-sm">Retry</button>
          </>
        )}
      </div>
    </div>
  );
}
