import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import EntityManager from "../../components/admin/EntityManager";
import type { Subject } from "../../lib/types";

export default function AdminQuestionBank() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  useEffect(() => { api.get<Subject[]>("/subjects").then(setSubjects); }, []);

  return (
    <EntityManager
      config={{
        title: "Question Bank",
        endpoint: "/question-bank",
        orderable: true,
        columns: ["question", "tag", "subjectId", "published"],
        fields: [
          { key: "question", label: "Question", required: true, type: "textarea" },
          { key: "answer", label: "Answer (optional)", type: "textarea" },
          { key: "subjectId", label: "Subject", type: "select", required: true, options: subjects.map((s) => ({ value: s.id, label: s.name })) },
          { key: "tag", label: "Tag", type: "select", options: [
            { value: "viva", label: "Viva" },
            { value: "numerical", label: "Numerical" },
            { value: "mcq", label: "MCQ" },
            { value: "important", label: "Important" },
            { value: "exam", label: "Exam" },
          ] },
          { key: "difficulty", label: "Difficulty", type: "select", options: [
            { value: "beginner", label: "Beginner" }, { value: "intermediate", label: "Intermediate" }, { value: "advanced", label: "Advanced" },
          ] },
          { key: "published", label: "Published", type: "checkbox" },
        ],
      }}
    />
  );
}
