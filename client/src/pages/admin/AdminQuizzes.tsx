import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import type { Quiz, Subject, QuizQuestion } from "../../lib/types";
import GlassCard from "../../components/GlassCard";

export default function AdminQuizzes() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [newQuestion, setNewQuestion] = useState({ question: "", explanation: "", options: [{ text: "", isCorrect: true }, { text: "", isCorrect: false }] });

  async function load() {
    const [q, s] = await Promise.all([api.get<Quiz[]>("/quizzes"), api.get<Subject[]>("/subjects")]);
    setQuizzes(q); setSubjects(s);
  }
  useEffect(() => { load(); }, []);

  async function createQuiz() {
    if (!subjects.length) { alert("Create a Subject first."); return; }
    const title = prompt("Quiz title?");
    if (!title) return;
    await api.post("/quizzes", { title, subjectId: subjects[0].id });
    load();
  }

  async function openQuiz(id: number) {
    const full = await api.get<Quiz>(`/quizzes/${id}/full`);
    setActiveQuiz(full);
  }

  async function addQuestion() {
    if (!activeQuiz) return;
    await api.post(`/quizzes/${activeQuiz.id}/questions`, newQuestion);
    setNewQuestion({ question: "", explanation: "", options: [{ text: "", isCorrect: true }, { text: "", isCorrect: false }] });
    openQuiz(activeQuiz.id);
  }

  async function deleteQuestion(qid: number) {
    if (!activeQuiz) return;
    await api.delete(`/questions/${qid}`);
    openQuiz(activeQuiz.id);
  }

  async function togglePublish(id: number, published: boolean) {
    await api.patch(`/quizzes/${id}`, { published: !published });
    load();
  }

  async function duplicateQuiz(id: number) {
    await api.post(`/quizzes/${id}/duplicate`, {});
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold">Quizzes</h1>
        <button onClick={createQuiz} className="btn-primary !px-4 !py-2 text-sm">+ Add Quiz</button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <GlassCard className="p-0 overflow-hidden" hover={false}>
          {quizzes.map((q) => (
            <button key={q.id} onClick={() => openQuiz(q.id)} className={`w-full text-left px-4 py-3 border-b border-white/5 hover:bg-white/5 flex items-center justify-between gap-2 ${activeQuiz?.id === q.id ? "bg-white/10" : ""}`}>
              <span className="truncate">{q.title}</span>
              <span className="flex items-center gap-2 shrink-0">
                <span onClick={(e) => { e.stopPropagation(); duplicateQuiz(q.id); }} className="text-[10px] text-accent-cyan hover:underline">Duplicate</span>
                <span onClick={(e) => { e.stopPropagation(); togglePublish(q.id, (q as any).published); }} className={`badge !text-[10px] ${(q as any).published ? "!text-emerald-400" : ""}`}>
                  {(q as any).published ? "Published" : "Draft"}
                </span>
              </span>
            </button>
          ))}
          {quizzes.length === 0 && <p className="p-6 muted text-sm">No quizzes yet.</p>}
        </GlassCard>

        {activeQuiz && (
          <GlassCard className="p-5" hover={false}>
            <p className="font-semibold mb-3">{activeQuiz.title} — Questions</p>
            <div className="space-y-3 mb-5">
              {(activeQuiz.questions || []).map((q: QuizQuestion) => (
                <div key={q.id} className="border border-white/10 rounded-xl p-3">
                  <div className="flex items-start justify-between">
                    <p className="text-sm font-medium">{q.question}</p>
                    <button onClick={() => deleteQuestion(q.id)} className="text-red-400 text-xs">Delete</button>
                  </div>
                  <ul className="text-xs muted mt-1 space-y-0.5">
                    {q.options.map((o) => <li key={o.id}>{o.isCorrect ? "✅" : "◯"} {o.text}</li>)}
                  </ul>
                </div>
              ))}
            </div>

            <p className="text-xs uppercase tracking-wide muted mb-2">Add Question (MCQ)</p>
            <textarea placeholder="Question" value={newQuestion.question} onChange={(e) => setNewQuestion({ ...newQuestion, question: e.target.value })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm mb-2" rows={2} />
            {newQuestion.options.map((o, i) => (
              <div key={i} className="flex items-center gap-2 mb-1">
                <input type="radio" checked={o.isCorrect} onChange={() => setNewQuestion({ ...newQuestion, options: newQuestion.options.map((op, j) => ({ ...op, isCorrect: i === j })) })} />
                <input value={o.text} onChange={(e) => { const opts = [...newQuestion.options]; opts[i] = { ...opts[i], text: e.target.value }; setNewQuestion({ ...newQuestion, options: opts }); }} placeholder={`Option ${i + 1}`} className="flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 text-sm" />
              </div>
            ))}
            <button onClick={() => setNewQuestion({ ...newQuestion, options: [...newQuestion.options, { text: "", isCorrect: false }] })} className="text-xs text-accent-cyan hover:underline mb-2">+ Add option</button>
            <textarea placeholder="Explanation (shown after answering)" value={newQuestion.explanation} onChange={(e) => setNewQuestion({ ...newQuestion, explanation: e.target.value })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm mb-2" rows={2} />
            <button onClick={addQuestion} className="btn-primary !py-2 !px-4 text-sm">Add Question</button>
          </GlassCard>
        )}
      </div>
    </div>
  );
}
