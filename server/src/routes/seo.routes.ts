import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, schema } from "../db/index.js";

const router = Router();

router.get("/robots.txt", (_req, res) => {
  const siteUrl = process.env.PUBLIC_SITE_URL || "http://localhost:5173";
  res.type("text/plain").send(
    [
      "User-agent: *",
      "Disallow: /admin",
      "Disallow: /api",
      "Allow: /",
      "",
      `Sitemap: ${siteUrl}/sitemap.xml`,
    ].join("\n")
  );
});

router.get("/sitemap.xml", async (_req, res) => {
  const siteUrl = process.env.PUBLIC_SITE_URL || "http://localhost:5173";
  const [subjects, lessons] = await Promise.all([
    db.select().from(schema.subjects).where(eq(schema.subjects.published, true)),
    db.select().from(schema.lessons).where(eq(schema.lessons.status, "published")),
  ]);

  const staticPages = ["", "/study", "/about", "/youtube", "/resources", "/contact"];

  const urls = [
    ...staticPages.map((p) => `${siteUrl}${p}`),
    ...subjects.map((s) => `${siteUrl}/study/${s.slug}`),
    ...lessons.map((l) => `${siteUrl}/study/lesson/${l.slug}`),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}
</urlset>`;

  res.type("application/xml").send(xml);
});

export default router;
