import React from "react";
import EntityManager from "../../components/admin/EntityManager";

export default function AdminCategories() {
  return (
    <EntityManager
      config={{
        title: "Categories",
        endpoint: "/categories",
        orderable: true,
        columns: ["name", "slug", "status", "order"],
        fields: [
          { key: "name", label: "Name", required: true },
          { key: "description", label: "Description", type: "textarea" },
          { key: "icon", label: "Icon (emoji)" },
          { key: "order", label: "Display Order", type: "number" },
          { key: "status", label: "Status", type: "select", options: [{ value: "published", label: "Published" }, { value: "draft", label: "Draft" }, { value: "archived", label: "Archived" }] },
        ],
      }}
    />
  );
}
