import { api } from "./api";

export type AnalyticsEvent =
  | "page_view" | "subject_opened" | "lesson_opened" | "video_clicked"
  | "quiz_started" | "quiz_completed" | "search_performed" | "chatbot_opened"
  | "chatbot_question" | "contact_submitted" | "subscription";

// Fire-and-forget — never blocks or throws into the calling UI.
export function track(eventType: AnalyticsEvent, metadata: Record<string, unknown> = {}) {
  api.post("/analytics/track", { eventType, metadata, path: window.location.pathname }).catch(() => {});
}
