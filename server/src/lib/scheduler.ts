import { eq } from "drizzle-orm";
import { db, schema } from "../db/index.js";
import { emailProvider } from "../providers/email/index.js";

const CHECK_INTERVAL_MS = 60 * 1000; // check once a minute

async function publishDueLessons() {
  const now = new Date();
  const due = (await db.select().from(schema.lessons).where(eq(schema.lessons.status, "scheduled"))).filter(
    (l) => l.scheduledAt && new Date(l.scheduledAt) <= now
  );
  for (const lesson of due) {
    await db.update(schema.lessons).set({ status: "published", publishedAt: now }).where(eq(schema.lessons.id, lesson.id));
    console.log(`[scheduler] Auto-published lesson #${lesson.id}: ${lesson.title}`);
  }
}

async function sendDueNotifications() {
  const now = new Date();
  const due = (await db.select().from(schema.notifications).where(eq(schema.notifications.status, "scheduled"))).filter(
    (n) => n.scheduledAt && new Date(n.scheduledAt) <= now
  );
  for (const notif of due) {
    const subscribers = await db.select().from(schema.subscribers).where(eq(schema.subscribers.status, "active"));
    const filter = (notif.recipientFilter as string[]) || [];
    const recipients = filter.length
      ? subscribers.filter((s) => (s.preferences as string[] | null)?.some((p) => filter.includes(p)))
      : subscribers;

    for (const r of recipients) {
      const html = `<h2>${notif.heading || notif.subject}</h2><p>${notif.message}</p>${
        notif.buttonUrl ? `<p><a href="${notif.buttonUrl}">${notif.buttonText || "View"}</a></p>` : ""
      }`;
      await emailProvider.send({ to: r.email, subject: notif.subject, html });
    }

    await db.update(schema.notifications).set({ status: "sent", sentAt: now }).where(eq(schema.notifications.id, notif.id));
    console.log(`[scheduler] Auto-sent scheduled notification #${notif.id} to ${recipients.length} recipients`);
  }
}

let started = false;

export function startScheduler() {
  if (started) return; // guard against double-start in dev hot-reload
  started = true;
  setInterval(() => {
    publishDueLessons().catch((err) => console.error("[scheduler] publishDueLessons failed:", err));
    sendDueNotifications().catch((err) => console.error("[scheduler] sendDueNotifications failed:", err));
  }, CHECK_INTERVAL_MS);
  console.log(`[scheduler] Started — checking for scheduled lessons/notifications every ${CHECK_INTERVAL_MS / 1000}s`);
}
