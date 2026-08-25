import type { AIProvider, ChatAskInput, ChatAskResult, LessonKnowledge } from "./types.js";

// A free, zero-API-key "Concept Assistant" that answers using the platform's
// own published lesson content via simple keyword overlap scoring. It never
// invents facts: if nothing scores well enough it says so plainly and the
// caller logs the question as a Content Gap for the educator to review.
//
// Replace this whole provider with a real LLM call once you have an API key —
// see providers/ai/index.ts for where to wire it in. Keep the same
// AIProvider interface so nothing else in the app needs to change.

const STOPWORDS = new Set([
  "the", "is", "a", "an", "of", "to", "in", "and", "or", "what", "how",
  "why", "does", "do", "on", "for", "with", "explain", "define", "definition",
  "me", "please", "can", "you", "tell", "about", "difference", "between",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

function score(queryTokens: string[], doc: LessonKnowledge): number {
  const docTokens = new Set(tokenize(`${doc.title} ${doc.topicName ?? ""} ${doc.plainText}`));
  let hits = 0;
  for (const t of queryTokens) if (docTokens.has(t)) hits += 1;
  return hits / Math.max(queryTokens.length, 1);
}

function summarize(doc: LessonKnowledge): string {
  const clean = doc.plainText.replace(/\s+/g, " ").trim();
  return clean.length > 320 ? clean.slice(0, 320).trim() + "…" : clean;
}

export const demoAIProvider: AIProvider = {
  name: "demo",
  async ask(input: ChatAskInput): Promise<ChatAskResult> {
    const queryTokens = tokenize(input.message);

    // Prefer the lesson the student is currently reading, if it's relevant.
    let candidates = input.knowledgeBase;
    if (input.lessonContextId) {
      const contextDoc = candidates.find((d) => d.lessonId === input.lessonContextId);
      if (contextDoc) {
        const contextScore = score(queryTokens, contextDoc);
        if (contextScore >= 0.2) {
          return {
            reply: `${summarize(contextDoc)}\n\n📚 This is from the lesson you're currently studying.`,
            sourceLessonId: contextDoc.lessonId,
            sourceLabel: `${contextDoc.subjectName}${contextDoc.topicName ? " → " + contextDoc.topicName : ""} → ${contextDoc.title}`,
            sourceUrl: contextDoc.url,
            matched: true,
          };
        }
      }
    }

    const scored = candidates
      .map((doc) => ({ doc, s: score(queryTokens, doc) }))
      .sort((a, b) => b.s - a.s);

    const best = scored[0];
    if (best && best.s >= 0.25) {
      const doc = best.doc;
      let reply = summarize(doc);
      if (doc.youtubeVideoId) {
        reply += `\n\n▶ A related lecture is attached to this lesson.`;
      }
      reply += `\n\n📚 Study this properly: ${doc.subjectName}${doc.topicName ? " → " + doc.topicName : ""} → ${doc.title}`;
      return {
        reply,
        sourceLessonId: doc.lessonId,
        sourceLabel: `${doc.subjectName}${doc.topicName ? " → " + doc.topicName : ""} → ${doc.title}`,
        sourceUrl: doc.url,
        matched: true,
      };
    }

    return {
      reply:
        "I couldn't find that in the current study material yet. I've noted your question so the educator can consider adding a lesson on it — in the meantime, try browsing Study or asking a more specific concept name.",
      matched: false,
    };
  },
};
