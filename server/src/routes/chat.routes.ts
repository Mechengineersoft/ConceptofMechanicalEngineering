import { Router } from "express";
import crypto from "node:crypto";
import { eq, ilike } from "drizzle-orm";
import { db, schema } from "../db/index.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { aiProvider } from "../providers/ai/index.js";
import type { LessonKnowledge } from "../providers/ai/types.js";

const router = Router();

// Flattens a lesson's content blocks into plain text for keyword matching /
// future embedding pipelines (see PART 2 §36 RAG architecture note).
function blocksToPlainText(blocks: { data: Record<string, unknown> }[]): string {
  return blocks
    .map((b) => {
      const d = b.data || {};
      return [d.heading, d.title, d.text, d.content, d.definition, d.explanation, d.summary]
        .filter(Boolean)
        .join(" ");
    })
    .join(" ");
}

async function buildKnowledgeBase(): Promise<LessonKnowledge[]> {
  const lessons = await db.select().from(schema.lessons).where(eq(schema.lessons.status, "published"));
  const subjects = await db.select().from(schema.subjects);
  const topics = await db.select().from(schema.topics);
  const kb: LessonKnowledge[] = [];
  for (const lesson of lessons) {
    const blocks = await db.select().from(schema.lessonBlocks).where(eq(schema.lessonBlocks.lessonId, lesson.id));
    const subject = subjects.find((s) => s.id === lesson.subjectId);
    const topic = lesson.topicId ? topics.find((t) => t.id === lesson.topicId) : undefined;
    kb.push({
      lessonId: lesson.id,
      title: lesson.title,
      url: `/study/lesson/${lesson.slug}`,
      subjectName: subject?.name || "Study",
      topicName: topic?.name,
      plainText: `${lesson.shortDescription || ""} ${blocksToPlainText(blocks)}`,
      youtubeVideoId: lesson.youtubeVideoId,
    });
  }
  return kb;
}

router.post(
  "/chat/ask",
  rateLimit({ windowMs: 60 * 1000, max: 20, keyPrefix: "chat" }),
  async (req, res) => {
    const { message, sessionToken, lessonContextId, history } = req.body || {};
    if (!message || String(message).trim().length === 0) {
      return res.status(400).json({ error: "Message is required." });
    }
    if (String(message).length > 800) {
      return res.status(400).json({ error: "Message is too long — please shorten your question." });
    }

    let token = sessionToken;
    let session = token
      ? (await db.select().from(schema.chatSessions).where(eq(schema.chatSessions.sessionToken, token)).limit(1))[0]
      : undefined;

    if (!session) {
      token = crypto.randomUUID();
      [session] = await db
        .insert(schema.chatSessions)
        .values({ sessionToken: token, lessonContext: lessonContextId ?? null })
        .returning();
    }

    await db.insert(schema.chatMessages).values({ sessionId: session.id, role: "user", content: message });

    const knowledgeBase = await buildKnowledgeBase();
    const result = await aiProvider.ask({
      message,
      history: Array.isArray(history) ? history.slice(-10) : [],
      lessonContextId: lessonContextId ?? null,
      knowledgeBase,
    });

    await db.insert(schema.chatMessages).values({
      sessionId: session.id,
      role: "assistant",
      content: result.reply,
      sourceLessonId: result.sourceLessonId ?? null,
    });

    if (!result.matched) {
      const existing = await db
        .select()
        .from(schema.contentGapQuestions)
        .where(ilike(schema.contentGapQuestions.question, message))
        .limit(1);
      if (existing.length) {
        await db
          .update(schema.contentGapQuestions)
          .set({ count: existing[0].count + 1, lastAskedAt: new Date() })
          .where(eq(schema.contentGapQuestions.id, existing[0].id));
      } else {
        await db.insert(schema.contentGapQuestions).values({ question: message });
      }
    }

    res.json({
      sessionToken: token,
      reply: result.reply,
      sourceLabel: result.sourceLabel,
      sourceUrl: result.sourceUrl,
    });
  }
);

router.get("/chat/content-gaps", requireAdmin, async (_req, res) => {
  const rows = await db.select().from(schema.contentGapQuestions);
  res.json(rows.sort((a, b) => b.count - a.count));
});

router.patch("/chat/content-gaps/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.update(schema.contentGapQuestions).set(req.body).where(eq(schema.contentGapQuestions.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Not found." });
  res.json(row);
});

export default router;
