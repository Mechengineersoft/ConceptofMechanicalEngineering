import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import EntityManager from "../../components/admin/EntityManager";
import type { Subject } from "../../lib/types";

export default function AdminFormulaSheet() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  useEffect(() => { api.get<Subject[]>("/subjects").then(setSubjects); }, []);

  return (
    <EntityManager
      config={{
        title: "Formula Sheet",
        endpoint: "/formula-sheet",
        orderable: true,
        columns: ["title", "formula", "subjectId", "published"],
        fields: [
          { key: "title", label: "Title", required: true },
          { key: "subjectId", label: "Subject", type: "select", required: true, options: subjects.map((s) => ({ value: s.id, label: s.name })) },
          { key: "formula", label: "Formula", required: true },
          { key: "variables", label: "Variables (explain each symbol)", type: "textarea" },
          { key: "description", label: "Description / when to use it", type: "textarea" },
          { key: "published", label: "Published", type: "checkbox" },
        ],
      }}
    />
  );
}
