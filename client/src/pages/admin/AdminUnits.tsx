import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import EntityManager from "../../components/admin/EntityManager";
import type { Subject } from "../../lib/types";

export default function AdminUnits() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  useEffect(() => { api.get<Subject[]>("/subjects").then(setSubjects); }, []);

  return (
    <EntityManager
      config={{
        title: "Units",
        endpoint: "/units",
        orderable: true,
        columns: ["name", "unitNumber", "subjectId", "published"],
        fields: [
          { key: "name", label: "Name", required: true },
          { key: "subjectId", label: "Subject", type: "select", required: true, options: subjects.map((s) => ({ value: s.id, label: s.name })) },
          { key: "unitNumber", label: "Unit Number", type: "number" },
          { key: "description", label: "Description", type: "textarea" },
          { key: "published", label: "Published", type: "checkbox" },
          { key: "order", label: "Display Order", type: "number" },
        ],
      }}
    />
  );
}
