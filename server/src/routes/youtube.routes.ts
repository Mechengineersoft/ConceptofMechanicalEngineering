import { Router } from "express";
import { eq, asc } from "drizzle-orm";
import { db, schema } from "../db/index.js";
import { requireContentWrite, requireContentDelete } from "../middleware/requireAdmin.js";
import { extractYouTubeId, youtubeThumbnail } from "../lib/youtube.js";

const router = Router();

router.get("/youtube", async (req, res) => {
  const { subjectId, featured, publishedOnly } = req.query;
  let rows = await db.select().from(schema.youtubeVideos).orderBy(asc(schema.youtubeVideos.order));
  if (subjectId) rows = rows.filter((r) => r.subjectId === Number(subjectId));
  if (featured === "true") rows = rows.filter((r) => r.featured);
  if (publishedOnly === "true") rows = rows.filter((r) => r.published);
  res.json(rows);
});

router.post("/youtube", requireContentWrite, async (req, res) => {
  const body = req.body || {};
  const videoId = extractYouTubeId(body.url || "");
  if (!videoId) return res.status(400).json({ error: "Could not detect a valid YouTube video ID from that URL." });
  const [row] = await db
    .insert(schema.youtubeVideos)
    .values({ ...body, videoId, thumbnail: body.thumbnail || youtubeThumbnail(videoId) })
    .returning();
  res.status(201).json(row);
});

router.patch("/youtube/:id", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const updates = { ...req.body };
  if (updates.url) {
    const videoId = extractYouTubeId(updates.url);
    if (!videoId) return res.status(400).json({ error: "Could not detect a valid YouTube video ID from that URL." });
    updates.videoId = videoId;
    updates.thumbnail = updates.thumbnail || youtubeThumbnail(videoId);
  }
  const [row] = await db.update(schema.youtubeVideos).set(updates).where(eq(schema.youtubeVideos.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Video not found." });
  res.json(row);
});

router.delete("/youtube/:id", requireContentDelete, async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(schema.youtubeVideos).where(eq(schema.youtubeVideos.id, id));
  res.json({ success: true });
});

export default router;
