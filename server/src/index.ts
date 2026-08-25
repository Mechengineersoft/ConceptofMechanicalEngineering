import "dotenv/config";
import express from "express";
import cors from "cors";
import session from "express-session";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

import authRoutes from "./routes/auth.routes.js";
import contentRoutes from "./routes/content.routes.js";
import lessonsRoutes from "./routes/lessons.routes.js";
import quizzesRoutes from "./routes/quizzes.routes.js";
import youtubeRoutes from "./routes/youtube.routes.js";
import mediaRoutes from "./routes/media.routes.js";
import subscribersRoutes from "./routes/subscribers.routes.js";
import enquiriesRoutes from "./routes/enquiries.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import settingsRoutes from "./routes/settings.routes.js";
import founderRoutes from "./routes/founder.routes.js";
import searchRoutes from "./routes/search.routes.js";
import adminDashboardRoutes from "./routes/admin.dashboard.routes.js";
import adminUsersRoutes from "./routes/admin-users.routes.js";
import notificationsRoutes from "./routes/notifications.routes.js";
import testimonialsRoutes from "./routes/testimonials.routes.js";
import analyticsRoutes from "./routes/analytics.routes.js";
import exportImportRoutes from "./routes/export-import.routes.js";
import seoRoutes from "./routes/seo.routes.js";
import formulaSheetRoutes from "./routes/formula-sheet.routes.js";
import questionBankRoutes from "./routes/question-bank.routes.js";
import captchaRoutes from "./routes/captcha.routes.js";
import { startScheduler } from "./lib/scheduler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 4000);
const isProd = process.env.NODE_ENV === "production";

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  if (isProd) res.setHeader("Strict-Transport-Security", "max-age=63072000; includeSubDomains");
  next();
});

function resolveClientOrigin(): string[] | string {
  const explicit = process.env.CLIENT_ORIGIN;
  if (explicit) return explicit.split(",").map((s) => s.trim()).filter(Boolean);
  const origins = ["http://localhost:5173", "http://localhost:4000", "http://127.0.0.1:5173"];
  const renderDomain = process.env.RENDER_EXTERNAL_URL;
  if (renderDomain) origins.push(renderDomain);
  return origins;
}

app.use(
  cors({
    origin: resolveClientOrigin(),
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));

function resolveClientDistDir(): string | null {
  const candidates = [
    path.join(process.cwd(), "client-dist"),
    path.join(process.cwd(), "..", "client", "dist"),
    path.join(process.cwd(), "..", "client-dist"),
    path.join(__dirname, "..", "client-dist"),
    path.join(__dirname, "..", "..", "client", "dist"),
    path.join(__dirname, "..", "..", "client-dist"),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.existsSync(path.join(c, "index.html"))) return c;
  }
  return null;
}

const clientDistDir = resolveClientDistDir();
if (clientDistDir) {
  console.log(`📂 Serving client SPA from: ${clientDistDir}`);
} else if (isProd) {
  console.warn("⚠️  Production mode but client dist folder not found — client UI won't be served.");
}

app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev-only-secret-change-me",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  })
);

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
app.use("/uploads", express.static(uploadDir));

// SEO: sitemap.xml / robots.txt served at the site root (not under /api)
app.use("/", seoRoutes);

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api", contentRoutes);
app.use("/api", lessonsRoutes);
app.use("/api", quizzesRoutes);
app.use("/api", youtubeRoutes);
app.use("/api", mediaRoutes);
app.use("/api", subscribersRoutes);
app.use("/api", enquiriesRoutes);
app.use("/api", chatRoutes);
app.use("/api", settingsRoutes);
app.use("/api", founderRoutes);
app.use("/api", searchRoutes);
app.use("/api", adminDashboardRoutes);
app.use("/api", adminUsersRoutes);
app.use("/api", notificationsRoutes);
app.use("/api", testimonialsRoutes);
app.use("/api", analyticsRoutes);
app.use("/api", exportImportRoutes);
app.use("/api", formulaSheetRoutes);
app.use("/api", questionBankRoutes);
app.use("/api", captchaRoutes);

if (clientDistDir) {
  app.use(express.static(clientDistDir, {
    maxAge: isProd ? "1y" : 0,
    index: false,
  }));

  const clientIndexHtml = path.join(clientDistDir, "index.html");
  app.get(/^\/(?!api|uploads|sitemap\.xml|robots\.txt).*$/, (_req, res) => {
    res.sendFile(clientIndexHtml);
  });
}

app.use("/api", notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`✅ Mech Engineer Soft API running on http://localhost:${PORT}`);
  console.log(`   AI provider:      ${process.env.AI_PROVIDER || "demo"}`);
  console.log(`   Email provider:   ${process.env.EMAIL_PROVIDER || "demo"}`);
  console.log(`   Storage provider: ${process.env.STORAGE_PROVIDER || "demo"}`);
  console.log(`   Captcha:          ${process.env.CAPTCHA_ENABLED === "true" ? "enabled" : "disabled"}`);
  startScheduler();
});
