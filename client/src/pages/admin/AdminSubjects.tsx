import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import EntityManager from "../../components/admin/EntityManager";
import type { Category, Program } from "../../lib/types";

export default function AdminSubjects() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  useEffect(() => {
    api.get<Category[]>("/categories").then(setCategories);
    api.get<Program[]>("/programs").then(setPrograms);
  }, []);

  return (
    <EntityManager
      config={{
        title: "Subjects",
        endpoint: "/subjects",
        orderable: true,
        columns: ["name", "slug", "published", "featured", "order"],
        fields: [
          { key: "name", label: "Name", required: true },
          { key: "categoryId", label: "Category", type: "select", required: true, options: categories.map((c) => ({ value: c.id, label: c.name })) },
          { key: "programId", label: "Program", type: "select", required: true, options: programs.map((p) => ({ value: p.id, label: p.name })) },
          { key: "shortDescription", label: "Short Description", type: "textarea" },
          { key: "description", label: "Detailed Description", type: "textarea" },
          { key: "instructor", label: "Instructor" },
          { key: "icon", label: "Icon (emoji)" },
          { key: "difficulty", label: "Difficulty", type: "select", options: [{ value: "beginner", label: "Beginner" }, { value: "intermediate", label: "Intermediate" }, { value: "advanced", label: "Advanced" }] },
          { key: "featured", label: "Featured", type: "checkbox" },
          { key: "published", label: "Published", type: "checkbox" },
          { key: "order", label: "Display Order", type: "number" },
        ],
      }}
    />
  );
}
