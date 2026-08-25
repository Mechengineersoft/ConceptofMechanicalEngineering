import "dotenv/config";
import { db, schema } from "./index.js";
import { hashPassword } from "../auth/password.js";
import { slugify } from "../lib/slug.js";
import { eq } from "drizzle-orm";

async function main() {
  console.log("Seeding database...");

  // ---- Admin ----
  const existingAdmin = await db.select().from(schema.admins).limit(1);
  if (!existingAdmin.length) {
    const passwordHash = await hashPassword("ChangeMe123!");
    await db.insert(schema.admins).values({
      name: "--------",
      email: "admin@example.com",
      passwordHash,
      role: "super_admin",
    });
    console.log("  ✔ Created demo admin — admin@example.com / ChangeMe123! (CHANGE THIS)");
  } else {
    console.log("  ↷ Admin already exists, skipping.");
  }

  // ---- Founder profile (placeholders per spec — no fake info) ----
  const existingFounder = await db.select().from(schema.founderProfile).limit(1);
  if (!existingFounder.length) {
    await db.insert(schema.founderProfile).values({
      name: "--------",
      title: "--------",
      qualifications: ["M.Tech in Mechanical Engineering (Thermal Engineering)", "MCA"],
      shortBio: "--------",
      longBio: "--------",
      photo: null,
      visible: true,
    });
    console.log("  ✔ Created founder profile placeholder.");
  }

  // ---- Category / Program ----
  let [category] = await db.select().from(schema.categories).where(eq(schema.categories.slug, "mechanical-engineering")).limit(1);
  if (!category) {
    [category] = await db
      .insert(schema.categories)
      .values({ name: "Mechanical Engineering", slug: "mechanical-engineering", description: "Core focus area.", order: 0, status: "published" })
      .returning();
    console.log("  ✔ Created category: Mechanical Engineering");
  }

  let [program] = await db.select().from(schema.programs).where(eq(schema.programs.slug, "btech")).limit(1);
  if (!program) {
    [program] = await db
      .insert(schema.programs)
      .values({ categoryId: category.id, name: "B.Tech", slug: "btech", description: "Bachelor of Technology", order: 0, status: "published" })
      .returning();
    console.log("  ✔ Created program: B.Tech");
  }

  // ---- Demo Subject: Thermodynamics ----
  let [subject] = await db.select().from(schema.subjects).where(eq(schema.subjects.slug, "thermodynamics")).limit(1);
  if (!subject) {
    [subject] = await db
      .insert(schema.subjects)
      .values({
        programId: program.id,
        categoryId: category.id,
        name: "Thermodynamics",
        slug: "thermodynamics",
        shortDescription: "The study of energy, heat and work, and how they interconvert.",
        description: "Thermodynamics is one of the foundational subjects of Mechanical Engineering, covering systems, energy transfer, and the laws that govern them.",
        instructor: "--------",
        difficulty: "beginner",
        learningObjectives: [
          "Understand basic thermodynamic concepts and terminology",
          "Explain the difference between open, closed and isolated systems",
          "Apply the first law of thermodynamics to simple problems",
        ],
        featured: true,
        published: true,
        order: 0,
        isDemo: true,
      })
      .returning();
    console.log("  ✔ Created demo subject: Thermodynamics");
  }

  let [unit] = await db.select().from(schema.units).where(eq(schema.units.subjectId, subject.id)).limit(1);
  if (!unit) {
    [unit] = await db
      .insert(schema.units)
      .values({ subjectId: subject.id, name: "Basic Concepts", unitNumber: 1, description: "Foundational definitions used throughout the subject.", published: true, order: 0 })
      .returning();
    console.log("  ✔ Created demo unit: Basic Concepts");
  }

  let [topic] = await db.select().from(schema.topics).where(eq(schema.topics.unitId, unit.id)).limit(1);
  if (!topic) {
    [topic] = await db
      .insert(schema.topics)
      .values({
        unitId: unit.id,
        name: "Thermodynamic System",
        slug: "thermodynamic-system",
        shortDescription: "Definitions of system, surroundings and boundary.",
        featured: true,
        published: true,
        order: 0,
      })
      .returning();
    console.log("  ✔ Created demo topic: Thermodynamic System");
  }

  // ---- Demo Lesson with content blocks ----
  const existingLessons = await db.select().from(schema.lessons).where(eq(schema.lessons.topicId, topic.id));
  if (!existingLessons.length) {
    const [lesson] = await db
      .insert(schema.lessons)
      .values({
        subjectId: subject.id,
        unitId: unit.id,
        topicId: topic.id,
        title: "Introduction to Thermodynamic System",
        slug: slugify("Introduction to Thermodynamic System"),
        shortDescription: "Understand the definition, classification and boundaries of a thermodynamic system.",
        contentType: "standard",
        difficulty: "beginner",
        readingTime: 6,
        author: "--------",
        status: "published",
        visibility: "free",
        featured: true,
        isDemo: true,
        publishedAt: new Date(),
      })
      .returning();

    const blocks: { type: string; order: number; data: Record<string, unknown> }[] = [
      { type: "heading", order: 0, data: { text: "What is a Thermodynamic System?", level: 2 } },
      {
        type: "paragraph",
        order: 1,
        data: {
          text:
            "In thermodynamics, we always begin by clearly defining what we are studying. That specific region or quantity of matter under study is called the system; everything else is the surroundings.",
        },
      },
      {
        type: "definition",
        order: 2,
        data: {
          term: "Thermodynamic System",
          definition: "A specified quantity of matter or a region in space chosen for thermodynamic study.",
        },
      },
      {
        type: "comparison",
        order: 3,
        data: {
          title: "Open vs Closed vs Isolated System",
          columnA: "Type",
          columnB: "Mass / Energy Transfer",
          rows: [
            { a: "Open System", b: "Both mass and energy can cross the boundary." },
            { a: "Closed System", b: "Only energy can cross the boundary; mass cannot." },
            { a: "Isolated System", b: "Neither mass nor energy can cross the boundary." },
          ],
        },
      },
      {
        type: "important_note",
        order: 4,
        data: { style: "exam_tip", text: "Exam tip: examiners frequently ask you to classify a given real-world example (e.g. a pressure cooker) as open, closed or isolated." },
      },
      {
        type: "numerical_problem",
        order: 5,
        data: {
          problem: "Classify a sealed, perfectly insulated thermos flask as open, closed, or isolated.",
          given: "The flask is sealed (no mass transfer) and perfectly insulated (no heat transfer).",
          solution: "Since neither mass nor energy crosses the boundary, this is an idealised isolated system.",
          answer: "Isolated system (idealised).",
        },
      },
      {
        type: "key_points",
        order: 6,
        data: {
          points: [
            "System = what you are studying; surroundings = everything else.",
            "Boundary separates system from surroundings — can be real or imaginary, fixed or movable.",
            "Systems are classified as open, closed, or isolated based on mass/energy transfer.",
          ],
        },
      },
      {
        type: "accordion",
        order: 7,
        data: {
          title: "Viva Questions",
          items: [
            { q: "What is a control volume?", a: "An open system with a fixed region in space through which mass and energy can flow." },
            { q: "Give a real-life example of a closed system.", a: "A sealed, rigid gas cylinder being heated — energy (heat) enters but the gas (mass) cannot escape." },
          ],
        },
      },
      { type: "summary", order: 8, data: { text: "A thermodynamic system is the specific matter or region we study, separated from its surroundings by a boundary, and classified as open, closed or isolated based on what can cross that boundary." } },
    ];

    await db.insert(schema.lessonBlocks).values(blocks.map((b) => ({ lessonId: lesson.id, ...b })));
    console.log("  ✔ Created demo lesson with content blocks: Introduction to Thermodynamic System");

    // ---- Demo quiz attached to the lesson ----
    const [quiz] = await db
      .insert(schema.quizzes)
      .values({ lessonId: lesson.id, subjectId: subject.id, topicId: topic.id, title: "Quick Check: Thermodynamic System", published: true })
      .returning();

    const [q1] = await db
      .insert(schema.quizQuestions)
      .values({ quizId: quiz.id, question: "In an open system, which of the following can cross the boundary?", type: "mcq", explanation: "Open systems allow both mass and energy transfer — e.g. an air compressor.", marks: 1, order: 0 })
      .returning();
    await db.insert(schema.quizOptions).values([
      { questionId: q1.id, text: "Only energy", isCorrect: false, order: 0 },
      { questionId: q1.id, text: "Only mass", isCorrect: false, order: 1 },
      { questionId: q1.id, text: "Both mass and energy", isCorrect: true, order: 2 },
      { questionId: q1.id, text: "Neither", isCorrect: false, order: 3 },
    ]);
    console.log("  ✔ Created demo quiz.");
  }

  // ---- Demo YouTube video row (points at the real channel, no video assumed) ----
  const existingVideos = await db.select().from(schema.youtubeVideos).where(eq(schema.youtubeVideos.subjectId, subject.id));
  if (!existingVideos.length) {
    console.log("  ↷ Skipped demo YouTube video row — add real lecture URLs from Admin → YouTube.");
  }

  // ---- Default settings ----
  const settingsToSeed: Record<string, unknown> = {
    site_name: "Concept of Mechanical Engineering by S M",
    parent_brand: "Mech Engineer Soft",
    youtube_channel_url: "https://www.youtube.com/channel/UCm0ma5051qbVeca114NZl6w",
  };
  for (const [key, value] of Object.entries(settingsToSeed)) {
    const existing = await db.select().from(schema.siteSettings).where(eq(schema.siteSettings.key, key)).limit(1);
    if (!existing.length) await db.insert(schema.siteSettings).values({ key, value });
  }

  console.log("Seeding complete.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
