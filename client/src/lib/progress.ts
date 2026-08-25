// Client-side-only bookmarks & reading progress, per the spec's "use
// localStorage until account-based students exist" instruction. Swap for a
// database-backed version later by keeping this same function signature and
// calling the API instead.

const BOOKMARKS_KEY = "mes-bookmarks";
const PROGRESS_KEY = "mes-progress";
const LAST_LESSON_KEY = "mes-last-lesson";

export interface Bookmark { lessonId: number; title: string; url: string; addedAt: string; sectionId?: string; sectionTitle?: string; }
export interface LastLesson { lessonId: number; title: string; url: string; subjectName: string; visitedAt: string; }

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function writeJSON(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full/unavailable — ignore */ }
}

export function getBookmarks(): Bookmark[] { return readJSON<Bookmark[]>(BOOKMARKS_KEY, []); }

export function isBookmarked(lessonId: number, sectionId?: string): boolean {
  return getBookmarks().some((b) => b.lessonId === lessonId && b.sectionId === sectionId);
}

export function toggleBookmark(bookmark: Bookmark): boolean {
  const current = getBookmarks();
  const exists = current.some((b) => b.lessonId === bookmark.lessonId && b.sectionId === bookmark.sectionId);
  const next = exists
    ? current.filter((b) => !(b.lessonId === bookmark.lessonId && b.sectionId === bookmark.sectionId))
    : [...current, bookmark];
  writeJSON(BOOKMARKS_KEY, next);
  return !exists; // returns true if now bookmarked
}

export function markLessonComplete(lessonId: number) {
  const progress = readJSON<Record<number, boolean>>(PROGRESS_KEY, {});
  progress[lessonId] = true;
  writeJSON(PROGRESS_KEY, progress);
}

export function isLessonComplete(lessonId: number): boolean {
  return !!readJSON<Record<number, boolean>>(PROGRESS_KEY, {})[lessonId];
}

export function setLastLesson(lesson: LastLesson) { writeJSON(LAST_LESSON_KEY, lesson); }
export function getLastLesson(): LastLesson | null { return readJSON<LastLesson | null>(LAST_LESSON_KEY, null); }
