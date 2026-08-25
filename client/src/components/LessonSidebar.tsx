import React, { useState } from "react";
import { Link } from "react-router-dom";
import type { Subject } from "../lib/types";

export default function LessonSidebar({ subject, activeLessonSlug }: { subject: Subject; activeLessonSlug?: string }) {
  const [collapsed, setCollapsed] = useState<Record<number, boolean>>({});

  return (
    <aside className="glass p-4 h-fit lg:sticky lg:top-24">
      <p className="text-xs uppercase tracking-wide muted mb-3">{subject.name}</p>
      <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1">
        {(subject.units || []).map((unit) => (
          <div key={unit.id}>
            <button
              onClick={() => setCollapsed((c) => ({ ...c, [unit.id]: !c[unit.id] }))}
              className="w-full flex items-center justify-between text-left text-sm font-semibold py-2"
            >
              <span>Unit {unit.unitNumber}: {unit.name}</span>
              <span className="muted">{collapsed[unit.id] ? "+" : "–"}</span>
            </button>
            {!collapsed[unit.id] && (
              <ul className="pl-3 border-l border-white/10 space-y-1 mb-2">
                {unit.topics.map((topic) => (
                  <li key={topic.id}>
                    <Link
                      to={`/study/topic/${topic.slug}`}
                      className={`block text-sm rounded-lg px-2 py-1.5 ${activeLessonSlug === topic.slug ? "bg-white/10 text-white" : "muted hover:text-white"}`}
                    >
                      {topic.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </aside>
  );
}
