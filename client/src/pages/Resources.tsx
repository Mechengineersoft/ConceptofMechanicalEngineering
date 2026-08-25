import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import type { Subject } from "../lib/types";
import GlassCard from "../components/GlassCard";
import { useSeo } from "../lib/useSeo";

interface FormulaEntry { id: number; subjectId: number; title: string; formula: string; variables?: string; description?: string; }
interface QuestionItem { id: number; subjectId: number; question: string; answer?: string; tag: string; }

export default function Resources() {
  useSeo({ title: "Resources", description: "Formula sheets, revision notes and important questions." });
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [formulas, setFormulas] = useState<FormulaEntry[]>([]);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [activeSubject, setActiveSubject] = useState<number | null>(null);
  const [openFormulaFor, setOpenFormulaFor] = useState<number | null>(null);
  const [openQuestionsFor, setOpenQuestionsFor] = useState<number | null>(null);

  useEffect(() => {
    api.get<Subject[]>("/subjects?publishedOnly=true").then(setSubjects).catch(() => {});
    api.get<FormulaEntry[]>("/formula-sheet?publishedOnly=true").then(setFormulas).catch(() => {});
    api.get<QuestionItem[]>("/question-bank?publishedOnly=true").then(setQuestions).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-5 md:px-6 py-14">
      <h1 className="text-3xl font-extrabold mb-2">Resources</h1>
      <p className="muted mb-10">Formula sheets, revision notes and important questions — organized by subject.</p>

      <div className="grid sm:grid-cols-2 gap-5">
        {subjects.map((s) => {
          const subjectFormulas = formulas.filter((f) => f.subjectId === s.id);
          const subjectQuestions = questions.filter((q) => q.subjectId === s.id);
          return (
            <GlassCard key={s.id} className="p-6">
              <p className="font-semibold">{s.name}</p>
              <p className="muted text-sm mt-1">{s.shortDescription}</p>
              <div className="flex flex-wrap gap-2 mt-4">
                <button onClick={() => setOpenFormulaFor(openFormulaFor === s.id ? null : s.id)} className="badge hover:border-accent/40">📐 Formula Sheet ({subjectFormulas.length})</button>
                <button onClick={() => setOpenQuestionsFor(openQuestionsFor === s.id ? null : s.id)} className="badge hover:border-accent/40">🎤 Questions ({subjectQuestions.length})</button>
              </div>

              {openFormulaFor === s.id && (
                <div className="mt-4 space-y-2">
                  {subjectFormulas.length === 0 && <p className="muted text-xs">No formulas added yet.</p>}
                  {subjectFormulas.map((f) => (
                    <div key={f.id} className="formula-card !text-sm">
                      <p className="text-xs muted font-sans mb-1">{f.title}</p>
                      <p className="!my-0">{f.formula}</p>
                      {f.variables && <p className="text-xs muted font-sans mt-1">{f.variables}</p>}
                    </div>
                  ))}
                </div>
              )}

              {openQuestionsFor === s.id && (
                <div className="mt-4 space-y-2">
                  {subjectQuestions.length === 0 && <p className="muted text-xs">No questions added yet.</p>}
                  {subjectQuestions.map((q) => (
                    <details key={q.id} className="text-sm border border-white/10 rounded-lg px-3 py-2">
                      <summary className="cursor-pointer font-medium">{q.question} <span className="badge !text-[9px] ml-1">{q.tag}</span></summary>
                      {q.answer && <p className="muted text-xs mt-2">{q.answer}</p>}
                    </details>
                  ))}
                </div>
              )}
            </GlassCard>
          );
        })}
        {subjects.length === 0 && <GlassCard className="p-10 text-center muted col-span-2">No resources published yet.</GlassCard>}
      </div>
    </div>
  );
}
