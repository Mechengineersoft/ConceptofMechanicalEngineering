import { Router } from "express";
import multer from "multer";
import { eq } from "drizzle-orm";
import { db, schema } from "../db/index.js";
import { requireAdmin, requireContentWrite, requireContentDelete } from "../middleware/requireAdmin.js";
import { storageProvider } from "../providers/storage/index.js";

const router = Router();
const upload = multer({ limits: { fileSize: 15 * 1024 * 1024 } }); // 15MB cap

router.get("/media", requireAdmin, async (_req, res) => {
  const rows = await db.select().from(schema.media);
  res.json(rows);
});

router.post("/media/upload", requireContentWrite, upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded." });
  const allowed = ["image/png", "image/jpeg", "image/webp", "image/svg+xml", "application/pdf"];
  if (!allowed.includes(req.file.mimetype)) {
    return res.status(400).json({ error: "Unsupported file type." });
  }
  const result = await storageProvider.save({
    buffer: req.file.buffer,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
  });
  const [row] = await db
    .insert(schema.media)
    .values({
      filename: result.filename,
      url: result.url,
      mimeType: result.mimeType,
      size: result.size,
      altText: req.body?.altText || "",
    })
    .returning();
  res.status(201).json(row);
});

router.delete("/media/:id", requireContentDelete, async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(schema.media).where(eq(schema.media.id, id));
  res.json({ success: true });
});

export default router;
