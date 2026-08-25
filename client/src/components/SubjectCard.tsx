import React from "react";
import { Link } from "react-router-dom";
import type { Subject } from "../lib/types";
import GlassCard from "./GlassCard";

export default function SubjectCard({ subject }: { subject: Subject }) {
  return (
    <GlassCard className="p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between">
          <span className="text-3xl">{subject.icon || "⚙️"}</span>
          {subject.isDemo && <span className="badge !text-[10px]">Demo Content</span>}
        </div>
        <h3 className="mt-4 text-lg font-bold">{subject.name}</h3>
        <p className="muted text-sm mt-1 line-clamp-2">{subject.shortDescription}</p>
      </div>
      <div className="mt-6 flex items-center justify-between">
        <span className="text-xs muted capitalize">{subject.difficulty || "beginner"}</span>
        <Link to={`/study/${subject.slug}`} className="btn-secondary !px-4 !py-2 text-xs">
          Start Learning →
        </Link>
      </div>
    </GlassCard>
  );
}
