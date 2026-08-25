import { Router } from "express";
import { db, schema } from "../db/index.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

const router = Router();

router.get("/admin/dashboard", requireAdmin, async (_req, res) => {
  const [subjects, lessons, youtubeVideos, subscribers, enquiries, contentGaps] = await Promise.all([
    db.select().from(schema.subjects),
    db.select().from(schema.lessons),
    db.select().from(schema.youtubeVideos),
    db.select().from(schema.subscribers),
    db.select().from(schema.enquiries),
    db.select().from(schema.contentGapQuestions),
  ]);

  res.json({
    publishedSubjects: subjects.filter((s) => s.published).length,
    publishedLessons: lessons.filter((l) => l.status === "published").length,
    draftLessons: lessons.filter((l) => l.status === "draft").length,
    scheduledLessons: lessons.filter((l) => l.status === "scheduled").length,
    publishedVideos: youtubeVideos.filter((v) => v.published).length,
    totalSubscribers: subscribers.filter((s) => s.status === "active").length,
    newEnquiries: enquiries.filter((e) => e.status === "new").length,
    openContentGaps: contentGaps.filter((c) => c.status === "open").length,
  });
});

export default router;
