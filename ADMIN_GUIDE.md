# Admin Guide

## Logging in
Go to `/admin/login`, enter your admin email/password. Sessions last 7 days.

## Changing the founder photo
Admin → Founder Profile → upload a photo (Media Library) → select it as the
Primary Photo → Save. The public Home, About and YouTube pages read this
automatically — nothing is hardcoded.

## Adding a Subject (typical content path)
1. Admin → Categories — make sure "Mechanical Engineering" exists (seeded by default).
2. Admin → Programs — make sure "B.Tech" exists.
3. Admin → Subjects → **+ Add Subject** → fill name, description, pick Category + Program → Save.
4. Admin → Units → **+ Add Unit** → attach to the Subject.
5. Admin → Topics → **+ Add Topic** → attach to the Unit.
6. Admin → Subtopics → **+ Add Subtopic** → attach to the Topic (optional level).
7. Admin → Lessons → **+ Add Lesson** → attach to Subject/Unit/Topic/Subtopic → opens the Lesson Editor.

## Using the Lesson Editor
- Pick a template (Theory / Numerical / Formula Sheet / Viva / Revision / Interactive)
  or start blank.
- Click **+ Add Block** to add Heading, Paragraph, Formula, Definition, Important
  Note, Image, Table, Comparison, Example, Numerical Problem, YouTube, Quiz,
  Accordion, Flip Card, or Custom HTML/CSS/JS blocks.
- Drag blocks by their handle to reorder. Use Duplicate/Delete on each block.
- The editor autosaves your draft every few seconds ("Saving… / Saved").
- Click **Preview** any time to see exactly what students will see.
- Click **Publish** when ready. You can also **Schedule** a future publish date.

## Custom HTML/CSS/JS lessons
Use the "Custom Interactive Lesson" block if you already have interactive
HTML/CSS/JS notes (flip cards, tabs, diagrams). It renders inside an isolated
sandboxed iframe — it cannot access admin data, other students' data, or the
rest of the site.

## Attaching a YouTube video
Paste any YouTube URL format into a lesson's YouTube block, or into
Admin → YouTube Videos to attach a lecture to a Subject/Unit/Topic without
a full lesson. The video ID and thumbnail are detected automatically.

## Publishing workflow
Draft → Preview → Publish → (optional) Notify Subscribers. Unpublish returns
content to Draft without deleting it. Archive/Delete are separate, more final
actions with confirmation dialogs.

## Managing enquiries & subscribers
Admin → Enquiries shows every contact-form submission; mark them New / Read /
Contacted / Resolved and add internal notes. Admin → Subscribers lets you
search, filter, export and manage notification preferences.

## Chatbot
Admin → Chatbot controls the bot's name, avatar, greeting, personality mode,
and which content it's allowed to answer from. Admin → Content Gaps shows
questions students asked that don't match any published lesson — a ready-made
list of what to write next.

## WhatsApp / Phone buttons
Admin → Site Settings → Contact — set the WhatsApp number, default message,
and phone number. Floating buttons update immediately; leave a field blank to
hide that button.

## New in this update

- **Drag-and-drop reordering** — drag the ⠿ handle to reorder lesson content blocks, and rows in Categories/Programs/Subjects/Units/Topics/Subtopics/YouTube tables. Up/down buttons remain as a keyboard-accessible fallback in the lesson editor.
- **Scheduled publishing** — in the Lesson Editor, click "Schedule" instead of "Publish Now" to pick a future date/time.
- **Version history** — click "History" in the Lesson Editor to see every previous saved version and restore one (restoring itself creates a new version first, so it's reversible).
- **Bulk actions** — select multiple rows with the checkboxes in Lessons or any content table to publish/unpublish/archive/delete in one action.
- **Admin roles** — Super Admin, Content Admin, Editor, Support. Manage other admins and see full audit history under System → Admin Users / Audit Logs (Super Admin only). Site Settings and Founder Profile edits require Super Admin or Content Admin.
- **Table block** in the lesson editor now has a real row/column editor instead of raw JSON.
- **Bookmarks, "Mark as Complete," and "Continue Learning"** — stored in the student's browser (localStorage), no login required. Visible via the ☆/✓ buttons on each lesson, the Bookmarks page, and a "Continue Learning" card on Home.
- **Notification composer** — Admin → Notifications: draft a message, filter by subscriber preference, see an estimated recipient count, and send explicitly (never automatic).
- **Double opt-in subscribers** — new subscribers get a confirmation email before they're marked active; unconfirmed signups don't receive notifications.
- **Testimonials** — Admin → Testimonials, with a required consent checkbox before anything can be saved. Published + consented testimonials show on Home.
- **Analytics dashboard** — Admin → Analytics shows first-party event counts (no third-party trackers): page views, most-viewed subjects/lessons, top searches, top chatbot questions.
- **Export / Import** — Admin → Export/Import: download the full study hierarchy as JSON, or upload a JSON file to bulk-create draft content (nothing is ever auto-published from an import).
- **SEO** — every public page sets its own title/description; `/sitemap.xml` and `/robots.txt` are generated dynamically from published content.
- **PWA basics** — the site has a manifest and a minimal offline app-shell service worker (API/data is never cached, so content is always fresh when online).
- **Optional image optimization** — run `npm install sharp` in `server/` to enable automatic image resizing/WebP conversion on upload; without it, uploads are just saved as-is.

## Completing the remaining gap list

- **Prev/Next lesson + Related Content** — every lesson footer now shows Previous/Next lesson links (sequenced by the lesson's `order` field within its topic, or subject if no topic), plus a "Continue Exploring" panel with related topics, related lessons, and any attached YouTube videos.
- **Formula Sheet & Question Bank** — now standalone, admin-managed collections (Admin → Formula Sheet / Question Bank), independent of any single lesson. The public Resources page pulls real data from these per subject instead of static placeholders.
- **Revision tagging** — every lesson can be tagged Regular / Important / Revision / Exam Focus / Viva Focus from its editor settings panel; the tag shows as a badge on the public lesson page.
- **Scheduled publishing actually fires now** — a background scheduler (`server/src/lib/scheduler.ts`) checks once a minute for lessons whose scheduled time has passed and auto-publishes them, and for scheduled notifications, auto-sends them. No manual step needed once you've scheduled something.
- **Pre-publish quality checklist** — clicking Publish or Schedule in the Lesson Editor now shows a checklist (title set, description filled, has content, assigned to a subject, reading time set) before confirming. You can still publish with warnings, but you're shown them first.
- **Skeleton loaders** — Study and Lesson pages show animated placeholder skeletons instead of a plain "Loading…" line.
- **Mobile sticky bottom nav** — on phones, lesson pages show a fixed bottom bar with Previous / Contents (opens a TOC drawer) / Next.
- **Math CAPTCHA** — a zero-dependency, self-hosted arithmetic captcha (`server/src/lib/captcha.ts`) that's tamper-proof via an HMAC-signed token. Off by default; set `CAPTCHA_ENABLED=true` in `server/.env` to require it on the contact and subscribe forms.
- **Section-level bookmarking** — hovering any heading inside a lesson reveals a ☆ button to bookmark that specific section (not just the whole lesson); shown separately on the Bookmarks page.
- **Duplicate action** — now available for Topics (Admin → Topics) and Quizzes (Admin → Quizzes), in addition to the existing Lesson duplicate.
- **Accessibility pass** — added a "Skip to main content" link, `role="dialog"`/`aria-modal` on all modal dialogs, and `aria-label`/`aria-pressed` on icon-only buttons across the lesson reader and admin dialogs.

## Full accessibility & permissions pass

- **Focus trapping** — every modal dialog (content edit/delete forms, lesson schedule/version-history/publish-checklist popups, global search, mobile table-of-contents drawer) now traps Tab/Shift+Tab within itself, moves focus to the first control on open, restores focus to the trigger element on close, and closes on Escape. The chatbot panel (not a blocking modal) closes on Escape without trapping focus, since the rest of the page stays usable behind it by design.
- **Server-enforced role permissions** — write operations (create/update) on all content — categories, programs, subjects, units, topics, subtopics, lessons, content blocks, quizzes, YouTube videos, media, formula sheet entries, question bank items, testimonials — now require Super Admin, Content Admin, or Editor. Delete operations (including bulk actions) require Super Admin or Content Admin. The Support role is intentionally read-only on content — it's meant for handling enquiries/subscribers, matching the original role list.
- **Roles & Permissions page** — Admin → Roles & Permissions shows the exact same matrix that's enforced server-side, so there's one source of truth instead of guessing what each role can do.
- **UI reflects permissions** — Add/Edit/Duplicate/Delete/Bulk-action buttons are hidden (not just blocked after clicking) for roles that can't use them; Site Settings, Founder Profile, and Chatbot Settings show their fields as disabled with a "view only" note for roles below Content Admin.
