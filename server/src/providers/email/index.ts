import { demoEmailProvider } from "./demoProvider.js";
import type { EmailProvider } from "./types.js";

function resolveProvider(): EmailProvider {
  const providerName = (process.env.EMAIL_PROVIDER || "demo").toLowerCase();
  switch (providerName) {
    case "resend":
    case "sendgrid":
    case "postmark":
    case "smtp": {
      // TODO: real provider. Read process.env.EMAIL_API_KEY / EMAIL_FROM /
      // EMAIL_REPLY_TO here and implement `send()` against that provider's API,
      // returning the same { success, id?, error? } shape.
      console.warn(`[email] EMAIL_PROVIDER=${providerName} but no implementation wired up yet — falling back to demo.`);
      return demoEmailProvider;
    }
    case "demo":
    default:
      return demoEmailProvider;
  }
}

export const emailProvider: EmailProvider = resolveProvider();

export const templates = {
  welcomeSubscriber: (name: string) => ({
    subject: "You're subscribed — Concept of Mechanical Engineering by S M",
    html: `<p>Hi ${name || "there"},</p><p>You're now subscribed to updates on new study material, lectures and announcements.</p>`,
  }),
  newStudyMaterial: (lessonTitle: string, url: string) => ({
    subject: `New lesson published: ${lessonTitle}`,
    html: `<p>A new lesson just went live:</p><p><strong>${lessonTitle}</strong></p><p><a href="${url}">Open the lesson</a></p>`,
  }),
  enquiryConfirmation: (name: string) => ({
    subject: "We received your enquiry",
    html: `<p>Hi ${name},</p><p>Thanks for reaching out — the educator will get back to you shortly.</p>`,
  }),
  adminEnquiryNotice: (name: string, message: string) => ({
    subject: `New enquiry from ${name}`,
    html: `<p>${message}</p>`,
  }),
};
