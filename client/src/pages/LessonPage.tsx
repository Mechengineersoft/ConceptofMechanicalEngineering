import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../lib/api";
import type { Lesson, Subject, YouTubeVideo } from "../lib/types";
import LessonSidebar from "../components/LessonSidebar";
import TableOfContents from "../components/TableOfContents";
import ContentBlockRenderer, { extractHeadings } from "../components/ContentBlockRenderer";
import ChatbotWidget from "../components/ChatbotWidget";
import { SkeletonLessonPage } from "../components/Skeleton";
import { useSeo } from "../lib/useSeo";
import { track } from "../lib/analytics";
import { isBookmarked, toggleBookmark, markLessonComplete, isLessonComplete, setLastLesson } from "../lib/progress";
import { useFocusTrap } from "../lib/useFocusTrap";

interface NavLesson { id: number; title: string; slug: string; }
interface NavTopic { id: number; name: string; slug: string; }
interface Navigation {
  prevLesson: NavLesson | null;
  nextLesson: NavLesson | null;
  relatedTopics: NavTopic[];
  relatedLessons: NavLesson[];
  relatedVideos: YouTubeVideo[];
}

export default function LessonPage() {
  const { slug } = useParams();
  const [lesson, setLesson] = useState<(Lesson & { subject?: Subject }) | null>(null);
  const [subjectFull, setSubjectFull] = useState<Subject | null>(null);
  const [navigation, setNavigation] = useState<Navigation | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [fontScale, setFontScale] = useState(1);
  const [bookmarked, setBookmarked] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const tocTrapRef = useFocusTrap(mobileTocOpen, () => setMobileTocOpen(false));

  useSeo({ title: lesson?.title || "Lesson", description: lesson?.shortDescription });

  useEffect(() => {
    if (!slug) return;
    setNotFound(false);
    setLesson(null);
    setNavigation(null);
    api
      .get<Lesson & { subject: Subject }>(`/lessons/by-slug/${slug}`)
      .then(async (l) => {
        setLesson(l);
        setBookmarked(isBookmarked(l.id));
        setCompleted(isLessonComplete(l.id));
        track("lesson_opened", { lessonId: l.id, lessonTitle: l.title });
        api.get<Navigation>(`/lessons/${l.id}/navigation`).then(setNavigation).catch(() => {});
        if (l.subject) {
          const full = await api.get<Subject>(`/subjects/${l.subject.slug}`);
          setSubjectFull(full);
          setLastLesson({ lessonId: l.id, title: l.title, url: `/study/lesson/${l.slug}`, subjectName: l.subject.name, visitedAt: new Date().toISOString() });
        }
      })
      .catch(() => setNotFound(true));
  }, [slug]);

  if (notFound) return <div className="mx-auto max-w-3xl px-6 py-20 text-center muted">This lesson isn't available. It may be unpublished or the link is incorrect.</div>;
  if (!lesson) return <SkeletonLessonPage />;

  const blocks = lesson.blocks || [];
  const headings = extractHeadings(blocks);

  function handleBookmark() {
    if (!lesson) return;
    const nowBookmarked = toggleBookmark({ lessonId: lesson.id, title: lesson.title, url: `/study/lesson/${lesson.slug}`, addedAt: new Date().toISOString() });
    setBookmarked(nowBookmarked);
  }

  function handleMarkComplete() {
    if (!lesson) return;
    markLessonComplete(lesson.id);
    setCompleted(true);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 md:px-6 py-8 pb-24 md:pb-8">
      <a href="#lesson-main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:text-black focus:px-3 focus:py-2 focus:rounded">Skip to lesson content</a>

      <nav className="text-xs muted mb-6 px-1" aria-label="Breadcrumb">
        <Link to="/">Home</Link> <span>/</span> <Link to="/study">Study</Link>
        {lesson.subject && <> <span>/</span> <Link to={`/study/${lesson.subject.slug}`}>{lesson.subject.name}</Link></>}
        <span>/</span> <span className="text-white">{lesson.title}</span>
      </nav>

      <div className="grid lg:grid-cols-[260px_1fr_240px] gap-6 items-start">
        <div className="hidden lg:block">
          {subjectFull && <LessonSidebar subject={subjectFull} />}
        </div>

        <main id="lesson-main">
          <header className="glass p-6 md:p-8 mb-6">
            <div className="flex items-center gap-2 flex-wrap mb-3">
              {lesson.isDemo && <span className="badge">Demo Content</span>}
              {lesson.revisionTag && lesson.revisionTag !== "regular" && (
                <span className="badge !text-amber-400 capitalize">{lesson.revisionTag.replace(/_/g, " ")}</span>
              )}
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold">{lesson.title}</h1>
            <p className="muted mt-2">{lesson.shortDescription}</p>
            <div className="flex flex-wrap gap-4 mt-4 text-xs muted">
              <span>⏱ {lesson.readingTime || 5} min read</span>
              <span className="capitalize">📊 {lesson.difficulty || "beginner"}</span>
              {lesson.author && <span>✍️ {lesson.author}</span>}
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-5">
              <button onClick={() => setFontScale((s) => Math.max(0.85, s - 0.1))} className="badge" aria-label="Decrease font size">A-</button>
              <button onClick={() => setFontScale((s) => Math.min(1.4, s + 0.1))} className="badge" aria-label="Increase font size">A+</button>
              <button onClick={() => window.print()} className="badge" aria-label="Print this lesson">🖨 Print</button>
              <button onClick={() => navigator.clipboard?.writeText(window.location.href)} className="badge" aria-label="Copy link to this lesson">🔗 Copy Link</button>
              <button onClick={handleBookmark} className={`badge ${bookmarked ? "!text-accent-cyan" : ""}`} aria-pressed={bookmarked} aria-label={bookmarked ? "Remove bookmark" : "Bookmark this lesson"}>{bookmarked ? "★ Bookmarked" : "☆ Bookmark"}</button>
              <button onClick={handleMarkComplete} className={`badge ${completed ? "!text-emerald-400" : ""}`} aria-pressed={completed} aria-label="Mark lesson as complete">{completed ? "✓ Completed" : "Mark as Complete"}</button>
            </div>
          </header>

          <article className="lesson-prose glass p-6 md:p-8" style={{ fontSize: `${fontScale}rem` }}>
            {blocks.length === 0 ? (
              <p className="muted">This lesson doesn't have any content yet.</p>
            ) : (
              blocks.map((b) => <ContentBlockRenderer key={b.id} block={b} lessonId={lesson.id} lessonSlug={lesson.slug} />)
            )}
          </article>

          {/* PREV / NEXT NAVIGATION */}
          {navigation && (navigation.prevLesson || navigation.nextLesson) && (
            <div className="grid sm:grid-cols-2 gap-3 mt-6">
              {navigation.prevLesson ? (
                <Link to={`/study/lesson/${navigation.prevLesson.slug}`} className="glass-card p-4">
                  <p className="text-xs muted mb-1">← Previous Lesson</p>
                  <p className="font-medium text-sm">{navigation.prevLesson.title}</p>
                </Link>
              ) : <div />}
              {navigation.nextLesson && (
                <Link to={`/study/lesson/${navigation.nextLesson.slug}`} className="glass-card p-4 text-right sm:col-start-2">
                  <p className="text-xs muted mb-1">Next Lesson →</p>
                  <p className="font-medium text-sm">{navigation.nextLesson.title}</p>
                </Link>
              )}
            </div>
          )}

          {/* RELATED CONTENT */}
          {navigation && (navigation.relatedTopics.length > 0 || navigation.relatedLessons.length > 0 || navigation.relatedVideos.length > 0) && (
            <div className="glass p-6 mt-6">
              <p className="font-semibold mb-4">Continue Exploring</p>
              <div className="grid sm:grid-cols-3 gap-5 text-sm">
                {navigation.relatedTopics.length > 0 && (
                  <div>
                    <p className="text-xs uppercase tracking-wide muted mb-2">Related Topics</p>
                    <ul className="space-y-1.5">
                      {navigation.relatedTopics.map((t) => <li key={t.id}><Link to={`/study/topic/${t.slug}`} className="hover:text-accent-cyan">{t.name}</Link></li>)}
                    </ul>
                  </div>
                )}
                {navigation.relatedLessons.length > 0 && (
                  <div>
                    <p className="text-xs uppercase tracking-wide muted mb-2">Related Lessons</p>
                    <ul className="space-y-1.5">
                      {navigation.relatedLessons.map((l) => <li key={l.id}><Link to={`/study/lesson/${l.slug}`} className="hover:text-accent-cyan">{l.title}</Link></li>)}
                    </ul>
                  </div>
                )}
                {navigation.relatedVideos.length > 0 && (
                  <div>
                    <p className="text-xs uppercase tracking-wide muted mb-2">Related Videos</p>
                    <ul className="space-y-1.5">
                      {navigation.relatedVideos.map((v) => <li key={v.id}><a href={v.url} target="_blank" rel="noreferrer" className="hover:text-accent-cyan">▶ {v.title}</a></li>)}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between mt-6">
            <Link to={lesson.subject ? `/study/${lesson.subject.slug}` : "/study"} className="btn-secondary text-sm">← Back to Subject</Link>
          </div>
        </main>

        <div className="hidden xl:block">
          <TableOfContents headings={headings} />
        </div>
      </div>

      {/* MOBILE TABLE OF CONTENTS DRAWER */}
      {mobileTocOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 flex items-end xl:hidden" onClick={() => setMobileTocOpen(false)} role="dialog" aria-modal="true" aria-label="Table of contents">
          <div ref={tocTrapRef} className="glass w-full p-4 rounded-b-none max-h-[70vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <TableOfContents headings={headings} />
          </div>
        </div>
      )}

      {/* MOBILE STICKY BOTTOM NAV */}
      <div className="fixed bottom-0 left-0 right-0 z-30 glass !rounded-none border-t border-white/10 flex items-center justify-around py-2 md:hidden">
        {navigation?.prevLesson ? (
          <Link to={`/study/lesson/${navigation.prevLesson.slug}`} className="flex flex-col items-center text-xs muted px-3 py-1" aria-label="Previous lesson">
            <span className="text-lg">←</span>Prev
          </Link>
        ) : <span className="flex flex-col items-center text-xs opacity-30 px-3 py-1"><span className="text-lg">←</span>Prev</span>}
        <button onClick={() => setMobileTocOpen(true)} className="flex flex-col items-center text-xs muted px-3 py-1" aria-label="Table of contents">
          <span className="text-lg">☰</span>Contents
        </button>
        {navigation?.nextLesson ? (
          <Link to={`/study/lesson/${navigation.nextLesson.slug}`} className="flex flex-col items-center text-xs muted px-3 py-1" aria-label="Next lesson">
            <span className="text-lg">→</span>Next
          </Link>
        ) : <span className="flex flex-col items-center text-xs opacity-30 px-3 py-1"><span className="text-lg">→</span>Next</span>}
      </div>

      <ChatbotWidget lessonContextId={lesson.id} />
    </div>
  );
}
