import { Router } from "express";
import { db, schema } from "../db/index.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { rateLimit } from "../middleware/rateLimit.js";

const router = Router();

const ALLOWED_EVENTS = new Set([
  "page_view", "subject_opened", "lesson_opened", "video_clicked",
  "quiz_started", "quiz_completed", "search_performed", "chatbot_opened",
  "chatbot_question", "contact_submitted", "subscription",
]);

// Fire-and-forget first-party tracking — no third-party scripts, no PII required.
router.post(
  "/analytics/track",
  rateLimit({ windowMs: 60 * 1000, max: 60, keyPrefix: "analytics" }),
  async (req, res) => {
    const { eventType, metadata, path } = req.body || {};
    if (!ALLOWED_EVENTS.has(eventType)) return res.status(400).json({ error: "Unknown event type." });
    await db.insert(schema.analyticsEvents).values({ eventType, metadata: metadata || {}, path: path || null });
    res.status(201).json({ success: true });
  }
);

router.get("/analytics/summary", requireAdmin, async (_req, res) => {
  const rows = await db.select().from(schema.analyticsEvents);
  const now = Date.now();
  const last7d = rows.filter((r) => now - new Date(r.createdAt).getTime() < 7 * 24 * 3600 * 1000);
  const last30d = rows.filter((r) => now - new Date(r.createdAt).getTime() < 30 * 24 * 3600 * 1000);

  function countBy(list: typeof rows, key: (r: (typeof rows)[number]) => string) {
    const map: Record<string, number> = {};
    for (const r of list) {
      const k = key(r);
      map[k] = (map[k] || 0) + 1;
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 15);
  }

  res.json({
    totalEvents: rows.length,
    last7Days: last7d.length,
    last30Days: last30d.length,
    byType: countBy(rows, (r) => r.eventType),
    mostViewedLessons: countBy(rows.filter((r) => r.eventType === "lesson_opened"), (r) => String((r.metadata as any)?.lessonTitle || (r.metadata as any)?.lessonId || "unknown")),
    mostViewedSubjects: countBy(rows.filter((r) => r.eventType === "subject_opened"), (r) => String((r.metadata as any)?.subjectName || "unknown")),
    topSearches: countBy(rows.filter((r) => r.eventType === "search_performed"), (r) => String((r.metadata as any)?.query || "unknown")),
    topChatbotQuestions: countBy(rows.filter((r) => r.eventType === "chatbot_question"), (r) => String((r.metadata as any)?.question || "unknown")),
  });
});

export default router;
