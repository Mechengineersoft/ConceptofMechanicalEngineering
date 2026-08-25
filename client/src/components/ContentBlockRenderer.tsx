import React, { useState } from "react";
import type { LessonBlock } from "../lib/types";
import QuizPlayer from "./QuizPlayer";
import { isBookmarked, toggleBookmark } from "../lib/progress";

function slugifyHeading(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
}

export function extractHeadings(blocks: LessonBlock[]) {
  return blocks
    .filter((b) => b.type === "heading")
    .map((b) => ({ id: slugifyHeading(String(b.data.text || `section-${b.id}`)), text: String(b.data.text || "") }));
}

export default function ContentBlockRenderer({ block, lessonId, lessonSlug }: { block: LessonBlock; lessonId?: number; lessonSlug?: string }) {
  const d = block.data || {};

  switch (block.type) {
    case "heading":
      return <BookmarkableHeading text={String(d.text || "")} lessonId={lessonId} lessonSlug={lessonSlug} />;

    case "paragraph":
    case "text":
      return <p>{d.text as string}</p>;

    case "definition":
      return (
        <div className="glass p-5 border-l-4 border-accent my-4">
          <p className="text-xs uppercase tracking-wide text-accent-cyan font-semibold mb-1">Definition{d.term ? `: ${d.term}` : ""}</p>
          <p className="!my-0">{d.definition as string}</p>
        </div>
      );

    case "important_note":
    case "warning": {
      const styles: Record<string, string> = {
        exam_tip: "border-amber-400 bg-amber-400/5",
        viva_tip: "border-cyan-400 bg-cyan-400/5",
        warning: "border-red-400 bg-red-400/5",
        important: "border-accent bg-accent/5",
      };
      const label: Record<string, string> = {
        exam_tip: "📌 Exam Tip",
        viva_tip: "🎤 Viva Tip",
        warning: "⚠️ Warning",
        important: "❗ Important",
      };
      const styleKey = (d.style as string) || "important";
      return (
        <div className={`glass p-4 border-l-4 my-4 ${styles[styleKey] || styles.important}`}>
          <p className="text-xs font-semibold mb-1">{label[styleKey] || "Note"}</p>
          <p className="!my-0 text-sm">{d.text as string}</p>
        </div>
      );
    }

    case "formula":
      return (
        <div className="formula-card my-4">
          {d.title ? <p className="text-xs muted mb-1 font-sans">{d.title as string}</p> : null}
          <p className="!my-0">{d.formula as string}</p>
          {d.explanation ? <p className="text-xs muted mt-2 font-sans">{d.explanation as string}</p> : null}
        </div>
      );

    case "image":
      return (
        <figure className="my-5">
          <img src={d.url as string} alt={(d.altText as string) || ""} className="rounded-2xl border border-white/10 max-w-full" />
          {d.caption ? <figcaption className="text-xs muted mt-2 text-center">{d.caption as string}</figcaption> : null}
        </figure>
      );

    case "table": {
      const rows = (d.rows as string[][]) || [];
      return (
        <div className="my-4 overflow-x-auto">
          <table>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => <td key={j}>{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    case "comparison": {
      const rows = (d.rows as { a: string; b: string }[]) || [];
      return (
        <div className="glass p-5 my-5">
          {d.title ? <p className="font-semibold mb-3">{d.title as string}</p> : null}
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="font-semibold text-accent-cyan pb-2 border-b border-white/10">{(d.columnA as string) || "A"}</div>
            <div className="font-semibold text-accent pb-2 border-b border-white/10">{(d.columnB as string) || "B"}</div>
            {rows.map((r, i) => (
              <React.Fragment key={i}>
                <div className="py-2 border-b border-white/5">{r.a}</div>
                <div className="py-2 border-b border-white/5">{r.b}</div>
              </React.Fragment>
            ))}
          </div>
        </div>
      );
    }

    case "numerical_problem":
      return (
        <div className="glass p-5 my-5 space-y-2">
          <p className="text-xs uppercase tracking-wide text-accent-cyan font-semibold">Numerical Problem</p>
          <p><strong>Problem:</strong> {d.problem as string}</p>
          {d.given ? <p><strong>Given:</strong> {d.given as string}</p> : null}
          {d.solution ? <p><strong>Solution:</strong> {d.solution as string}</p> : null}
          {d.answer ? <p className="text-emerald-400"><strong>Answer:</strong> {d.answer as string}</p> : null}
        </div>
      );

    case "key_points": {
      const points = (d.points as string[]) || [];
      return (
        <div className="glass p-5 my-5">
          <p className="font-semibold mb-2">Key Points</p>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            {points.map((p, i) => <li key={i}>{p}</li>)}
          </ul>
        </div>
      );
    }

    case "list": {
      const items = (d.items as string[]) || [];
      const ordered = d.ordered as boolean;
      const Tag = ordered ? "ol" : "ul";
      return <Tag className={ordered ? "list-decimal pl-5" : "list-disc pl-5"}>{items.map((it, i) => <li key={i}>{it}</li>)}</Tag>;
    }

    case "accordion": {
      const items = (d.items as { q: string; a: string }[]) || [];
      return <AccordionBlock title={d.title as string} items={items} />;
    }

    case "flip_cards": {
      const cards = (d.cards as { front: string; back: string }[]) || [];
      return <FlipCards cards={cards} />;
    }

    case "tabs": {
      const tabs = (d.tabs as { label: string; content: string }[]) || [];
      return <TabsBlock tabs={tabs} />;
    }

    case "youtube": {
      const videoId = (d.videoId as string) || "";
      if (!videoId) return null;
      return (
        <div className="my-5 aspect-video rounded-2xl overflow-hidden border border-white/10">
          <iframe
            className="w-full h-full"
            src={`https://www.youtube.com/embed/${videoId}`}
            title={(d.title as string) || "YouTube video"}
            loading="lazy"
            allowFullScreen
          />
        </div>
      );
    }

    case "code":
      return (
        <pre className="glass p-4 overflow-x-auto my-4 text-sm font-mono">
          <code>{d.code as string}</code>
        </pre>
      );

    case "quote":
      return <blockquote className="border-l-4 border-accent pl-4 italic my-4 muted">{d.text as string}</blockquote>;

    case "summary":
      return (
        <div className="glass p-5 my-5 border-l-4 border-emerald-400">
          <p className="text-xs uppercase tracking-wide text-emerald-400 font-semibold mb-1">Summary</p>
          <p className="!my-0">{d.text as string}</p>
        </div>
      );

    case "quiz":
      return d.quizId ? <QuizPlayer quizId={Number(d.quizId)} /> : null;

    case "custom_html":
      return <CustomHtmlBlock html={(d.html as string) || ""} css={(d.css as string) || ""} js={(d.js as string) || ""} />;

    default:
      return null;
  }
}

function AccordionBlock({ title, items }: { title?: string; items: { q: string; a: string }[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  return (
    <div className="glass p-5 my-5">
      {title ? <p className="font-semibold mb-3">{title}</p> : null}
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="border border-white/10 rounded-xl overflow-hidden">
            <button
              onClick={() => setOpenIdx(openIdx === i ? null : i)}
              className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-medium hover:bg-white/5"
            >
              {item.q}
              <span className="muted">{openIdx === i ? "–" : "+"}</span>
            </button>
            {openIdx === i && <div className="px-4 pb-3 text-sm muted">{item.a}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

function FlipCards({ cards }: { cards: { front: string; back: string }[] }) {
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});
  return (
    <div className="grid sm:grid-cols-2 gap-4 my-5">
      {cards.map((c, i) => (
        <button
          key={i}
          onClick={() => setFlipped((f) => ({ ...f, [i]: !f[i] }))}
          className="glass-card p-6 text-left min-h-[110px] flex items-center"
        >
          <span className="text-sm">{flipped[i] ? c.back : c.front}</span>
        </button>
      ))}
    </div>
  );
}

function TabsBlock({ tabs }: { tabs: { label: string; content: string }[] }) {
  const [active, setActive] = useState(0);
  if (!tabs.length) return null;
  return (
    <div className="glass p-5 my-5">
      <div className="flex gap-2 mb-4 flex-wrap">
        {tabs.map((t, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium ${active === i ? "bg-white/15 text-white" : "muted hover:text-white"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <p className="text-sm">{tabs[active]?.content}</p>
    </div>
  );
}

function BookmarkableHeading({ text, lessonId, lessonSlug }: { text: string; lessonId?: number; lessonSlug?: string }) {
  const sectionId = slugifyHeading(text);
  const [bookmarked, setBookmarked] = useState(lessonId ? isBookmarked(lessonId, sectionId) : false);

  function handleClick() {
    if (!lessonId || !lessonSlug) return;
    const next = toggleBookmark({
      lessonId,
      title: text,
      url: `/study/lesson/${lessonSlug}#${sectionId}`,
      addedAt: new Date().toISOString(),
      sectionId,
      sectionTitle: text,
    });
    setBookmarked(next);
  }

  return (
    <h2 id={sectionId} className="scroll-mt-24 group flex items-center gap-2">
      {text}
      {lessonId && (
        <button
          onClick={handleClick}
          aria-label={bookmarked ? `Remove bookmark for section ${text}` : `Bookmark section ${text}`}
          className={`text-sm opacity-0 group-hover:opacity-100 transition-opacity ${bookmarked ? "!opacity-100 text-accent-cyan" : "muted"}`}
        >
          {bookmarked ? "★" : "☆"}
        </button>
      )}
    </h2>
  );
}

// Renders educator-supplied HTML/CSS/JS inside a sandboxed iframe. The sandbox
// attribute intentionally omits allow-same-origin so custom lesson code can
// never read admin cookies, tokens, or the parent page's DOM.
function CustomHtmlBlock({ html, css, js }: { html: string; css: string; js: string }) {
  const doc = `<!doctype html><html><head><style>${css}</style></head><body>${html}<script>${js}</script></body></html>`;
  return (
    <div className="my-5 rounded-2xl overflow-hidden border border-white/10">
      <iframe
        title="Interactive lesson"
        srcDoc={doc}
        sandbox="allow-scripts"
        className="w-full"
        style={{ minHeight: 400, background: "white" }}
      />
    </div>
  );
}
