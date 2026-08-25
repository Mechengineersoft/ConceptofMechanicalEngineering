import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import EntityManager from "../../components/admin/EntityManager";
import type { Unit } from "../../lib/types";

export default function AdminTopics() {
  const [units, setUnits] = useState<Unit[]>([]);
  useEffect(() => { api.get<Unit[]>("/units").then(setUnits); }, []);

  return (
    <EntityManager
      config={{
        title: "Topics",
        endpoint: "/topics",
        orderable: true,
        duplicable: true,
        columns: ["name", "slug", "unitId", "published", "featured"],
        fields: [
          { key: "name", label: "Name", required: true },
          { key: "unitId", label: "Unit", type: "select", required: true, options: units.map((u) => ({ value: u.id, label: u.name })) },
          { key: "shortDescription", label: "Short Description", type: "textarea" },
          { key: "description", label: "Detailed Description", type: "textarea" },
          { key: "youtubeVideoId", label: "YouTube Video ID (optional)" },
          { key: "featured", label: "Featured", type: "checkbox" },
          { key: "published", label: "Published", type: "checkbox" },
          { key: "order", label: "Display Order", type: "number" },
        ],
      }}
    />
  );
}
