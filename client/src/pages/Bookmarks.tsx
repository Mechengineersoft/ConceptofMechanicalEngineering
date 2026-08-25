import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getBookmarks, toggleBookmark, type Bookmark } from "../lib/progress";
import GlassCard from "../components/GlassCard";
import { useSeo } from "../lib/useSeo";

export default function Bookmarks() {
  useSeo({ title: "My Bookmarks", noindex: true });
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  useEffect(() => { setBookmarks(getBookmarks()); }, []);

  function remove(b: Bookmark) {
    toggleBookmark(b);
    setBookmarks(getBookmarks());
  }

  return (
    <div className="mx-auto max-w-3xl px-5 md:px-6 py-14">
      <h1 className="text-2xl font-extrabold mb-2">My Bookmarks</h1>
      <p className="muted mb-8">Saved on this device — whole lessons and specific sections. Bookmarks are stored locally in your browser.</p>
      <div className="space-y-3">
        {bookmarks.map((b, i) => (
          <GlassCard key={`${b.lessonId}-${b.sectionId || "full"}-${i}`} className="p-4 flex items-center justify-between">
            <div>
              <Link to={b.url} className="font-medium hover:text-accent-cyan">{b.sectionTitle || b.title}</Link>
              {b.sectionId && <p className="text-xs muted">Section in: {b.title}</p>}
            </div>
            <button onClick={() => remove(b)} className="text-red-400 text-xs hover:underline">Remove</button>
          </GlassCard>
        ))}
        {bookmarks.length === 0 && <GlassCard className="p-8 text-center muted">No bookmarks yet — open a lesson and tap ☆ Bookmark, or hover a heading to bookmark that section.</GlassCard>}
      </div>
    </div>
  );
}
