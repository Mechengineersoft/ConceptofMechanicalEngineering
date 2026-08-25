import {
  pgTable,
  serial,
  text,
  varchar,
  integer,
  boolean,
  timestamp,
  jsonb,
  pgEnum,
} from "drizzle-orm/pg-core";

// ============================================================
// ENUMS
// ============================================================
export const contentStatusEnum = pgEnum("content_status", [
  "draft",
  "published",
  "scheduled",
  "archived",
]);

export const visibilityEnum = pgEnum("visibility", [
  "free",
  "paid",
  "members_only",
  "coming_soon",
]);

export const difficultyEnum = pgEnum("difficulty", [
  "beginner",
  "intermediate",
  "advanced",
]);

export const enquiryStatusEnum = pgEnum("enquiry_status", [
  "new",
  "read",
  "contacted",
  "in_progress",
  "resolved",
  "archived",
]);

export const subscriberStatusEnum = pgEnum("subscriber_status", [
  "pending",
  "active",
  "unsubscribed",
]);

export const revisionTagEnum = pgEnum("revision_tag", [
  "regular",
  "important",
  "revision",
  "exam_focus",
  "viva_focus",
]);

export const adminRoleEnum = pgEnum("admin_role", [
  "super_admin",
  "content_admin",
  "editor",
  "support",
]);

// ============================================================
// ADMIN / AUTH
// ============================================================
export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 160 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: adminRoleEnum("role").notNull().default("super_admin"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  adminId: integer("admin_id"),
  action: varchar("action", { length: 120 }).notNull(),
  resource: varchar("resource", { length: 120 }).notNull(),
  resourceId: integer("resource_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ============================================================
// STUDY HIERARCHY: Category -> Program -> Subject -> Unit -> Topic -> Subtopic -> Lesson
// ============================================================
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  slug: varchar("slug", { length: 180 }).notNull().unique(),
  description: text("description"),
  icon: varchar("icon", { length: 80 }),
  image: text("image"),
  seoTitle: varchar("seo_title", { length: 200 }),
  seoDescription: text("seo_description"),
  order: integer("order").default(0).notNull(),
  status: contentStatusEnum("status").default("published").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const programs = pgTable("programs", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  slug: varchar("slug", { length: 140 }).notNull(),
  description: text("description"),
  order: integer("order").default(0).notNull(),
  status: contentStatusEnum("status").default("published").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const subjects = pgTable("subjects", {
  id: serial("id").primaryKey(),
  programId: integer("program_id").notNull(),
  categoryId: integer("category_id").notNull(),
  name: varchar("name", { length: 160 }).notNull(),
  slug: varchar("slug", { length: 180 }).notNull(),
  shortDescription: text("short_description"),
  description: text("description"),
  subjectCode: varchar("subject_code", { length: 40 }),
  coverImage: text("cover_image"),
  icon: varchar("icon", { length: 80 }),
  instructor: varchar("instructor", { length: 160 }),
  difficulty: difficultyEnum("difficulty").default("beginner"),
  learningObjectives: jsonb("learning_objectives").$type<string[]>().default([]),
  featured: boolean("featured").default(false).notNull(),
  published: boolean("published").default(false).notNull(),
  order: integer("order").default(0).notNull(),
  seoTitle: varchar("seo_title", { length: 200 }),
  seoDescription: text("seo_description"),
  isDemo: boolean("is_demo").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const units = pgTable("units", {
  id: serial("id").primaryKey(),
  subjectId: integer("subject_id").notNull(),
  name: varchar("name", { length: 160 }).notNull(),
  unitNumber: integer("unit_number").default(1).notNull(),
  description: text("description"),
  coverImage: text("cover_image"),
  published: boolean("published").default(false).notNull(),
  order: integer("order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const topics = pgTable("topics", {
  id: serial("id").primaryKey(),
  unitId: integer("unit_id").notNull(),
  name: varchar("name", { length: 160 }).notNull(),
  slug: varchar("slug", { length: 180 }).notNull(),
  shortDescription: text("short_description"),
  description: text("description"),
  youtubeVideoId: varchar("youtube_video_id", { length: 40 }),
  featured: boolean("featured").default(false).notNull(),
  published: boolean("published").default(false).notNull(),
  order: integer("order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const subtopics = pgTable("subtopics", {
  id: serial("id").primaryKey(),
  topicId: integer("topic_id").notNull(),
  name: varchar("name", { length: 160 }).notNull(),
  slug: varchar("slug", { length: 180 }).notNull(),
  published: boolean("published").default(false).notNull(),
  order: integer("order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const lessons = pgTable("lessons", {
  id: serial("id").primaryKey(),
  subjectId: integer("subject_id").notNull(),
  unitId: integer("unit_id"),
  topicId: integer("topic_id"),
  subtopicId: integer("subtopic_id"),
  title: varchar("title", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 220 }).notNull(),
  shortDescription: text("short_description"),
  contentType: varchar("content_type", { length: 60 }).default("standard").notNull(),
  difficulty: difficultyEnum("difficulty").default("beginner"),
  readingTime: integer("reading_time").default(5),
  author: varchar("author", { length: 120 }),
  thumbnail: text("thumbnail"),
  status: contentStatusEnum("status").default("draft").notNull(),
  visibility: visibilityEnum("visibility").default("free").notNull(),
  featured: boolean("featured").default(false).notNull(),
  revisionTag: revisionTagEnum("revision_tag").default("regular"),
  order: integer("order").default(0).notNull(),
  seoTitle: varchar("seo_title", { length: 200 }),
  seoDescription: text("seo_description"),
  canonicalUrl: text("canonical_url"),
  youtubeVideoId: varchar("youtube_video_id", { length: 40 }),
  isDemo: boolean("is_demo").default(false).notNull(),
  publishedAt: timestamp("published_at"),
  scheduledAt: timestamp("scheduled_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Structured content blocks — the heart of the lesson editor.
// `type` examples: heading, paragraph, image, formula, definition, important_note,
// warning, example, numerical_problem, table, comparison, list, quote, code,
// youtube, accordion, tabs, flip_cards, quiz, summary, key_points, custom_html
export const lessonBlocks = pgTable("lesson_blocks", {
  id: serial("id").primaryKey(),
  lessonId: integer("lesson_id").notNull(),
  type: varchar("type", { length: 60 }).notNull(),
  order: integer("order").default(0).notNull(),
  data: jsonb("data").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const lessonVersions = pgTable("lesson_versions", {
  id: serial("id").primaryKey(),
  lessonId: integer("lesson_id").notNull(),
  snapshot: jsonb("snapshot").$type<Record<string, unknown>>().notNull(),
  editedBy: integer("edited_by"),
  editedAt: timestamp("edited_at").defaultNow().notNull(),
});

// ============================================================
// QUIZZES
// ============================================================
export const quizzes = pgTable("quizzes", {
  id: serial("id").primaryKey(),
  lessonId: integer("lesson_id"),
  subjectId: integer("subject_id").notNull(),
  topicId: integer("topic_id"),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  published: boolean("published").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const quizQuestions = pgTable("quiz_questions", {
  id: serial("id").primaryKey(),
  quizId: integer("quiz_id").notNull(),
  question: text("question").notNull(),
  type: varchar("type", { length: 40 }).default("mcq").notNull(), // mcq | true_false | multi_select | short_answer
  explanation: text("explanation"),
  marks: integer("marks").default(1),
  difficulty: difficultyEnum("difficulty").default("beginner"),
  imageUrl: text("image_url"),
  formula: text("formula"),
  order: integer("order").default(0).notNull(),
});

export const quizOptions = pgTable("quiz_options", {
  id: serial("id").primaryKey(),
  questionId: integer("question_id").notNull(),
  text: text("text").notNull(),
  isCorrect: boolean("is_correct").default(false).notNull(),
  order: integer("order").default(0).notNull(),
});

// ============================================================
// YOUTUBE
// ============================================================
export const youtubeVideos = pgTable("youtube_videos", {
  id: serial("id").primaryKey(),
  url: text("url").notNull(),
  videoId: varchar("video_id", { length: 40 }).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  thumbnail: text("thumbnail"),
  categoryId: integer("category_id"),
  programId: integer("program_id"),
  subjectId: integer("subject_id"),
  unitId: integer("unit_id"),
  topicId: integer("topic_id"),
  lessonId: integer("lesson_id"),
  featured: boolean("featured").default(false).notNull(),
  published: boolean("published").default(true).notNull(),
  order: integer("order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ============================================================
// MEDIA LIBRARY
// ============================================================
export const media = pgTable("media", {
  id: serial("id").primaryKey(),
  filename: varchar("filename", { length: 260 }).notNull(),
  url: text("url").notNull(),
  mimeType: varchar("mime_type", { length: 100 }),
  size: integer("size"),
  altText: text("alt_text"),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

// ============================================================
// SUBSCRIBERS / ENQUIRIES / NOTIFICATIONS
// ============================================================
export const subscribers = pgTable("subscribers", {
  id: serial("id").primaryKey(),
  confirmToken: varchar("confirm_token", { length: 80 }),
  name: varchar("name", { length: 120 }),
  email: varchar("email", { length: 160 }).notNull().unique(),
  phone: varchar("phone", { length: 40 }),
  interestedSubject: varchar("interested_subject", { length: 160 }),
  preferences: jsonb("preferences").$type<string[]>().default([
    "new_study_material",
  ]),
  status: subscriberStatusEnum("status").default("active").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  confirmedAt: timestamp("confirmed_at"),
  unsubscribedAt: timestamp("unsubscribed_at"),
});

export const enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 160 }).notNull(),
  phone: varchar("phone", { length: 40 }),
  whatsapp: varchar("whatsapp", { length: 40 }),
  personType: varchar("person_type", { length: 40 }).default("student"),
  subjectOfInterest: varchar("subject_of_interest", { length: 160 }),
  message: text("message").notNull(),
  preferredContact: varchar("preferred_contact", { length: 40 }).default("email"),
  status: enquiryStatusEnum("status").default("new").notNull(),
  internalNotes: text("internal_notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  type: varchar("type", { length: 60 }).notNull(),
  subject: varchar("subject", { length: 200 }).notNull(),
  heading: varchar("heading", { length: 200 }),
  message: text("message").notNull(),
  buttonText: varchar("button_text", { length: 80 }),
  buttonUrl: text("button_url"),
  recipientFilter: jsonb("recipient_filter").$type<string[]>().default([]),
  scheduledAt: timestamp("scheduled_at"),
  sentAt: timestamp("sent_at"),
  status: varchar("status", { length: 40 }).default("draft").notNull(), // draft | scheduled | sent
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ============================================================
// FOUNDER PROFILE / SITE SETTINGS (singleton-style key/value + founder row)
// ============================================================
export const founderProfile = pgTable("founder_profile", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).default("--------"),
  title: varchar("title", { length: 160 }).default("--------"),
  shortBio: text("short_bio"),
  longBio: text("long_bio"),
  qualifications: jsonb("qualifications").$type<string[]>().default([
    "M.Tech in Mechanical Engineering (Thermal Engineering)",
    "MCA",
  ]),
  photo: text("photo"),
  email: varchar("email", { length: 160 }),
  phone: varchar("phone", { length: 40 }),
  whatsapp: varchar("whatsapp", { length: 40 }),
  socialLinks: jsonb("social_links").$type<Record<string, string>>().default({}),
  visible: boolean("visible").default(true).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// generic key/value settings store — used for site branding, homepage copy,
// chatbot config, contact numbers, theme colors, etc. Keeps the schema open
// to new settings without new migrations.
export const siteSettings = pgTable("site_settings", {
  key: varchar("key", { length: 120 }).primaryKey(),
  value: jsonb("value").$type<unknown>().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ============================================================
// CHATBOT
// ============================================================
export const chatSessions = pgTable("chat_sessions", {
  id: serial("id").primaryKey(),
  sessionToken: varchar("session_token", { length: 80 }).notNull().unique(),
  lessonContext: integer("lesson_context"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull(),
  role: varchar("role", { length: 20 }).notNull(), // user | assistant
  content: text("content").notNull(),
  sourceLessonId: integer("source_lesson_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const contentGapQuestions = pgTable("content_gap_questions", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  count: integer("count").default(1).notNull(),
  status: varchar("status", { length: 40 }).default("open").notNull(), // open | reviewed | lesson_created | ignored
  createdAt: timestamp("created_at").defaultNow().notNull(),
  lastAskedAt: timestamp("last_asked_at").defaultNow().notNull(),
});

// ============================================================
// TESTIMONIALS (admin-controlled, never auto-generated)
// ============================================================
export const testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  studentName: varchar("student_name", { length: 120 }).notNull(),
  photo: text("photo"),
  testimonialText: text("testimonial_text").notNull(),
  course: varchar("course", { length: 160 }),
  consentGiven: boolean("consent_given").default(false).notNull(),
  published: boolean("published").default(false).notNull(),
  order: integer("order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ============================================================
// ANALYTICS (lightweight first-party event log — no third-party trackers)
// ============================================================
export const analyticsEvents = pgTable("analytics_events", {
  id: serial("id").primaryKey(),
  eventType: varchar("event_type", { length: 60 }).notNull(),
  // e.g. page_view, subject_opened, lesson_opened, video_clicked,
  // quiz_started, quiz_completed, search_performed, chatbot_opened,
  // chatbot_question, contact_submitted, subscription
  metadata: jsonb("metadata").$type<Record<string, unknown>>().default({}),
  path: text("path"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ============================================================
// FORMULA SHEET (standalone, per-subject reference collection)
// ============================================================
export const formulaSheetEntries = pgTable("formula_sheet_entries", {
  id: serial("id").primaryKey(),
  subjectId: integer("subject_id").notNull(),
  topicId: integer("topic_id"),
  title: varchar("title", { length: 200 }).notNull(),
  formula: text("formula").notNull(),
  variables: text("variables"),
  description: text("description"),
  published: boolean("published").default(true).notNull(),
  order: integer("order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ============================================================
// QUESTION BANK (standalone, reusable across quizzes/revision/viva)
// ============================================================
export const questionBankItems = pgTable("question_bank_items", {
  id: serial("id").primaryKey(),
  subjectId: integer("subject_id").notNull(),
  topicId: integer("topic_id"),
  question: text("question").notNull(),
  answer: text("answer"),
  tag: varchar("tag", { length: 40 }).default("important").notNull(), // viva | numerical | mcq | important | exam
  difficulty: difficultyEnum("difficulty").default("beginner"),
  published: boolean("published").default(true).notNull(),
  order: integer("order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
