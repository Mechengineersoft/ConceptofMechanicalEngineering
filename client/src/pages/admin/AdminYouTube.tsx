import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import EntityManager from "../../components/admin/EntityManager";
import type { Subject } from "../../lib/types";

export default function AdminYouTube() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  useEffect(() => { api.get<Subject[]>("/subjects").then(setSubjects); }, []);

  return (
    <EntityManager
      config={{
        title: "YouTube Videos",
        endpoint: "/youtube",
        orderable: true,
        columns: ["title", "videoId", "subjectId", "published", "featured"],
        fields: [
          { key: "url", label: "YouTube URL", required: true },
          { key: "title", label: "Title", required: true },
          { key: "description", label: "Description", type: "textarea" },
          { key: "subjectId", label: "Subject", type: "select", options: subjects.map((s) => ({ value: s.id, label: s.name })) },
          { key: "featured", label: "Featured", type: "checkbox" },
          { key: "published", label: "Published", type: "checkbox" },
          { key: "order", label: "Display Order", type: "number" },
        ],
      }}
    />
  );
}
