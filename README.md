# Mech Engineer Soft — Concept of Mechanical Engineering by S M

A full educational content platform: database-driven Study CMS, lesson editor with
content blocks, quiz engine, YouTube integration, subscriber system, enquiries,
founder/site settings, and an AI "Concept Assistant" chatbot with a pluggable
provider (ships with a free demo/rule-based provider so the app is usable with
zero external API keys — swap in a real AI key later without touching the UI).

## Why everything "just works" without real keys yet

Every external dependency (AI provider, email provider, file storage) is written
behind a small provider interface in `server/src/providers/*`. Each has a
**demo** implementation with no external calls, and reads its config from
environment variables. When you get real credentials, set the env vars in
`.env` (see `.env.example`) — no code changes required, the app will
automatically use the real provider instead of the demo one.

## Tech stack

- **Backend:** Node.js, Express, TypeScript, PostgreSQL, Drizzle ORM, express-session, bcrypt
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS
- **Auth:** Session-based admin auth (bcrypt password hashing, httpOnly cookies)
- **AI:** Provider abstraction — demo keyword/content-matching provider by default
- **Email:** Provider abstraction — demo (console-log) provider by default
- **Storage:** Provider abstraction — demo (local disk) provider by default

## Project layout

```
server/     Express API, Drizzle schema, auth, providers, routes, seed script
client/     React admin + public site (Vite + Tailwind)
```

## Local setup

### 1. Database

Create a PostgreSQL database (locally, or a free instance from Supabase/Neon/Railway).

```bash
createdb mech_engineer_soft
```

### 2. Backend

```bash
cd server
cp .env.example .env
# edit .env — at minimum set DATABASE_URL and SESSION_SECRET
npm install
npm run db:push      # creates tables from the Drizzle schema
npm run db:seed      # inserts one demo admin + demo Mechanical Engineering content
npm run dev          # starts API on http://localhost:4000
```

Demo admin login created by the seed script:

- Email: `admin@example.com`
- Password: `ChangeMe123!`

**Change this password immediately after first login** (Admin → Change Password).

### 3. Frontend

```bash
cd client
cp .env.example .env   # sets VITE_API_URL
npm install
npm run dev             # starts site on http://localhost:5173
```

Visit `http://localhost:5173` for the public site and `http://localhost:5173/admin`
for the CMS.

## Replacing the demo providers with real ones later

### AI Chatbot
Edit `server/.env`:
```
AI_PROVIDER=openai        # or anthropic, or leave as "demo"
AI_API_KEY=sk-...
AI_MODEL=gpt-4o-mini
```
Then implement the matching branch in `server/src/providers/ai/index.ts`
(a `// TODO: real provider` marker shows exactly where). Until you do, the
`demo` provider keeps working — it answers from your own published lesson
content using keyword matching, and logs unanswered questions to the
Content Gaps table so you know what to write next.

### Email
Edit `server/.env`:
```
EMAIL_PROVIDER=resend     # or sendgrid, postmark, smtp
EMAIL_API_KEY=...
EMAIL_FROM=notify@yourdomain.com
```
Implement the branch in `server/src/providers/email/index.ts`. The `demo`
provider just logs emails to the server console and still stores everything
in the database, so nothing is lost while you wire up a real provider.

### File storage
Edit `server/.env`:
```
STORAGE_PROVIDER=s3       # or supabase, cloudinary
STORAGE_URL=...
STORAGE_KEY=...
```
Implement the branch in `server/src/providers/storage/index.ts`. The `demo`
provider saves uploads to `server/uploads/` on local disk and serves them
statically — fine for development, swap before real production traffic.

## Production notes

- Never commit `.env`.
- Rotate `SESSION_SECRET` and the seeded admin password before going live.
- Put the app behind HTTPS; `server/src/index.ts` sets `secure: true` on
  cookies when `NODE_ENV=production`.
- See `ADMIN_GUIDE.md` for day-to-day content operation and
  `CONTENT_GUIDE.md` for how to structure lessons.
