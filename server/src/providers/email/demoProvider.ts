import type { EmailProvider, EmailMessage } from "./types.js";

// Logs the email instead of sending it. Nothing is lost — enquiries and
// subscribers are still saved to the database — this only stands in for the
// actual delivery step until a real provider is configured.
export const demoEmailProvider: EmailProvider = {
  name: "demo",
  async send(message: EmailMessage) {
    console.log("──────── [DEMO EMAIL — not actually sent] ────────");
    console.log("To:", message.to);
    console.log("Subject:", message.subject);
    console.log("Body:", message.text || message.html.replace(/<[^>]+>/g, " "));
    console.log("───────────────────────────────────────────────────");
    return { success: true, id: `demo-${Date.now()}` };
  },
};
