import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, schema } from "../db/index.js";
import { requireContentWrite, requireContentDelete } from "../middleware/requireAdmin.js";

const router = Router();

router.get("/quizzes", async (req, res) => {
  const { lessonId, subjectId } = req.query;
  let rows = await db.select().from(schema.quizzes);
  if (lessonId) rows = rows.filter((r) => r.lessonId === Number(lessonId));
  if (subjectId) rows = rows.filter((r) => r.subjectId === Number(subjectId));
  res.json(rows);
});

router.get("/quizzes/:id/full", async (req, res) => {
  const id = Number(req.params.id);
  const [quiz] = await db.select().from(schema.quizzes).where(eq(schema.quizzes.id, id)).limit(1);
  if (!quiz) return res.status(404).json({ error: "Quiz not found." });
  const questions = await db.select().from(schema.quizQuestions).where(eq(schema.quizQuestions.quizId, id));
  const questionIds = questions.map((q) => q.id);
  const allOptions = questionIds.length ? await db.select().from(schema.quizOptions) : [];
  const optionsByQuestion: Record<number, any[]> = {};
  for (const o of allOptions) {
    if (!questionIds.includes(o.questionId)) continue;
    (optionsByQuestion[o.questionId] ??= []).push(o);
  }
  res.json({
    ...quiz,
    questions: questions.map((q) => ({ ...q, options: optionsByQuestion[q.id] || [] })),
  });
});

router.post("/quizzes", requireContentWrite, async (req, res) => {
  const body = req.body || {};
  if (!body.title || !body.subjectId) return res.status(400).json({ error: "title and subjectId are required." });
  const [row] = await db.insert(schema.quizzes).values(body).returning();
  res.status(201).json(row);
});

router.patch("/quizzes/:id", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.update(schema.quizzes).set(req.body).where(eq(schema.quizzes.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Quiz not found." });
  res.json(row);
});

router.post("/quizzes/:id/duplicate", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const [original] = await db.select().from(schema.quizzes).where(eq(schema.quizzes.id, id)).limit(1);
  if (!original) return res.status(404).json({ error: "Quiz not found." });
  const { id: _drop, createdAt, ...rest } = original as any;
  const [copy] = await db.insert(schema.quizzes).values({ ...rest, title: `${original.title} (Copy)`, published: false }).returning();

  const questions = await db.select().from(schema.quizQuestions).where(eq(schema.quizQuestions.quizId, id));
  for (const q of questions) {
    const { id: qid, quizId, ...qRest } = q as any;
    const [newQ] = await db.insert(schema.quizQuestions).values({ ...qRest, quizId: copy.id }).returning();
    const options = await db.select().from(schema.quizOptions).where(eq(schema.quizOptions.questionId, qid));
    if (options.length) {
      await db.insert(schema.quizOptions).values(options.map((o) => ({ questionId: newQ.id, text: o.text, isCorrect: o.isCorrect, order: o.order })));
    }
  }
  res.status(201).json(copy);
});

router.delete("/quizzes/:id", requireContentDelete, async (req, res) => {
  const id = Number(req.params.id);
  const questions = await db.select().from(schema.quizQuestions).where(eq(schema.quizQuestions.quizId, id));
  for (const q of questions) {
    await db.delete(schema.quizOptions).where(eq(schema.quizOptions.questionId, q.id));
  }
  await db.delete(schema.quizQuestions).where(eq(schema.quizQuestions.quizId, id));
  await db.delete(schema.quizzes).where(eq(schema.quizzes.id, id));
  res.json({ success: true });
});

// Questions
router.post("/quizzes/:id/questions", requireContentWrite, async (req, res) => {
  const quizId = Number(req.params.id);
  const { question, type, explanation, marks, difficulty, imageUrl, formula, order, options } = req.body || {};
  if (!question) return res.status(400).json({ error: "Question text required." });
  const [q] = await db
    .insert(schema.quizQuestions)
    .values({ quizId, question, type: type || "mcq", explanation, marks: marks ?? 1, difficulty, imageUrl, formula, order: order ?? 0 })
    .returning();
  if (Array.isArray(options) && options.length) {
    await db.insert(schema.quizOptions).values(
      options.map((o: any, i: number) => ({ questionId: q.id, text: o.text, isCorrect: !!o.isCorrect, order: i }))
    );
  }
  res.status(201).json(q);
});

router.patch("/questions/:id", requireContentWrite, async (req, res) => {
  const id = Number(req.params.id);
  const { options, ...rest } = req.body || {};
  const [row] = await db.update(schema.quizQuestions).set(rest).where(eq(schema.quizQuestions.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Question not found." });
  if (Array.isArray(options)) {
    await db.delete(schema.quizOptions).where(eq(schema.quizOptions.questionId, id));
    if (options.length) {
      await db.insert(schema.quizOptions).values(
        options.map((o: any, i: number) => ({ questionId: id, text: o.text, isCorrect: !!o.isCorrect, order: i }))
      );
    }
  }
  res.json(row);
});

router.delete("/questions/:id", requireContentDelete, async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(schema.quizOptions).where(eq(schema.quizOptions.questionId, id));
  await db.delete(schema.quizQuestions).where(eq(schema.quizQuestions.id, id));
  res.json({ success: true });
});

// Public: submit a quiz attempt, get scored back immediately (stateless — no login required)
router.post("/quizzes/:id/submit", async (req, res) => {
  const id = Number(req.params.id);
  const { answers } = req.body || {}; // { [questionId]: optionId | optionId[] }
  const questions = await db.select().from(schema.quizQuestions).where(eq(schema.quizQuestions.quizId, id));
  const allOptions = await db.select().from(schema.quizOptions);

  let score = 0;
  let total = 0;
  const review = questions.map((q) => {
    total += q.marks || 1;
    const correctOptionIds = allOptions.filter((o) => o.questionId === q.id && o.isCorrect).map((o) => o.id);
    const given = answers?.[q.id];
    const givenArr = Array.isArray(given) ? given : given !== undefined ? [given] : [];
    const isCorrect =
      correctOptionIds.length === givenArr.length && correctOptionIds.every((cid) => givenArr.includes(cid));
    if (isCorrect) score += q.marks || 1;
    return { questionId: q.id, isCorrect, correctOptionIds, explanation: q.explanation };
  });

  res.json({ score, total, percentage: total ? Math.round((score / total) * 100) : 0, review });
});

export default router;
