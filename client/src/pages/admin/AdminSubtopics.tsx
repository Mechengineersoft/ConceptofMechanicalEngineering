import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import EntityManager from "../../components/admin/EntityManager";
import type { Topic } from "../../lib/types";

export default function AdminSubtopics() {
  const [topics, setTopics] = useState<Topic[]>([]);
  useEffect(() => { api.get<Topic[]>("/topics").then(setTopics); }, []);

  return (
    <EntityManager
      config={{
        title: "Subtopics",
        endpoint: "/subtopics",
        orderable: true,
        columns: ["name", "slug", "topicId", "published"],
        fields: [
          { key: "name", label: "Name", required: true },
          { key: "topicId", label: "Topic", type: "select", required: true, options: topics.map((t) => ({ value: t.id, label: t.name })) },
          { key: "published", label: "Published", type: "checkbox" },
          { key: "order", label: "Display Order", type: "number" },
        ],
      }}
    />
  );
}
