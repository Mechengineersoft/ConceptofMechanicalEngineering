import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import EntityManager from "../../components/admin/EntityManager";
import type { Category } from "../../lib/types";

export default function AdminPrograms() {
  const [categories, setCategories] = useState<Category[]>([]);
  useEffect(() => { api.get<Category[]>("/categories").then(setCategories); }, []);

  return (
    <EntityManager
      config={{
        title: "Programs",
        endpoint: "/programs",
        orderable: true,
        columns: ["name", "slug", "categoryId", "status"],
        fields: [
          { key: "name", label: "Name", required: true },
          { key: "categoryId", label: "Category", type: "select", required: true, options: categories.map((c) => ({ value: c.id, label: c.name })) },
          { key: "description", label: "Description", type: "textarea" },
          { key: "order", label: "Display Order", type: "number" },
          { key: "status", label: "Status", type: "select", options: [{ value: "published", label: "Published" }, { value: "draft", label: "Draft" }] },
        ],
      }}
    />
  );
}
