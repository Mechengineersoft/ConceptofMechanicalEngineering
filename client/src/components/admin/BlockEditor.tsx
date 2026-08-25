import React, { useState } from "react";
import { api } from "../../lib/api";
import type { LessonBlock } from "../../lib/types";

const BLOCK_TYPES: { type: string; label: string; icon: string }[] = [
  { type: "heading", label: "Heading", icon: "H" },
  { type: "paragraph", label: "Paragraph", icon: "¶" },
  { type: "definition", label: "Definition", icon: "📖" },
  { type: "important_note", label: "Important Note", icon: "❗" },
  { type: "formula", label: "Formula", icon: "∑" },
  { type: "image", label: "Image", icon: "🖼" },
  { type: "table", label: "Table", icon: "▦" },
  { type: "comparison", label: "Comparison", icon: "⇄" },
  { type: "numerical_problem", label: "Numerical Problem", icon: "🧮" },
  { type: "key_points", label: "Key Points", icon: "📌" },
  { type: "list", label: "Bullet/Numbered List", icon: "•" },
  { type: "accordion", label: "Accordion (Viva Q&A)", icon: "🎤" },
  { type: "flip_cards", label: "Flip Cards", icon: "🔄" },
  { type: "tabs", label: "Tabs", icon: "🗂" },
  { type: "youtube", label: "YouTube Video", icon: "▶️" },
  { type: "quiz", label: "Quiz", icon: "❓" },
  { type: "code", label: "Code", icon: "⌨" },
  { type: "quote", label: "Quote", icon: "❝" },
  { type: "summary", label: "Summary", icon: "✅" },
  { type: "custom_html", label: "Custom Interactive Lesson (HTML/CSS/JS)", icon: "🧩" },
];

export default function BlockEditor({ lessonId, blocks, onChange }: { lessonId: number; blocks: LessonBlock[]; onChange: () => void }) {
  const [picking, setPicking] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const dragIndex = React.useRef<number | null>(null);

  async function addBlock(type: string) {
    await api.post(`/lessons/${lessonId}/blocks`, { type, order: blocks.length, data: defaultDataFor(type) });
    setPicking(false);
    onChange();
  }

  async function updateBlock(id: number, data: Record<string, unknown>) {
    await api.patch(`/blocks/${id}`, { data });
    onChange();
  }

  async function duplicateBlock(id: number) { await api.post(`/blocks/${id}/duplicate`, {}); onChange(); }
  async function deleteBlock(id: number) { if (confirm("Remove this block?")) { await api.delete(`/blocks/${id}`); onChange(); } }

  async function move(index: number, dir: -1 | 1) {
    const newBlocks = [...blocks];
    const target = index + dir;
    if (target < 0 || target >= newBlocks.length) return;
    [newBlocks[index], newBlocks[target]] = [newBlocks[target], newBlocks[index]];
    const blockOrders = newBlocks.map((b, i) => ({ id: b.id, order: i }));
    await api.post("/blocks/reorder", { blockOrders });
    onChange();
  }

  async function reorderTo(fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex) return;
    const newBlocks = [...blocks];
    const [moved] = newBlocks.splice(fromIndex, 1);
    newBlocks.splice(toIndex, 0, moved);
    const blockOrders = newBlocks.map((b, i) => ({ id: b.id, order: i }));
    await api.post("/blocks/reorder", { blockOrders });
    onChange();
  }

  return (
    <div className="space-y-3">
      {blocks.map((block, i) => (
        <div
          key={block.id}
          draggable
          onDragStart={() => { dragIndex.current = i; }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); if (dragIndex.current !== null) reorderTo(dragIndex.current, i); dragIndex.current = null; }}
          className="glass p-4 cursor-grab active:cursor-grabbing"
        >
          <div className="flex items-center justify-between">
            <button onClick={() => setExpandedId(expandedId === block.id ? null : block.id)} className="flex items-center gap-2 text-sm font-medium">
              <span className="muted" title="Drag to reorder">⠿</span>
              <span className="badge !text-[10px]">{BLOCK_TYPES.find((b) => b.type === block.type)?.icon || "◆"}</span>
              {BLOCK_TYPES.find((b) => b.type === block.type)?.label || block.type}
            </button>
            <div className="flex items-center gap-2 text-xs">
              <button onClick={() => move(i, -1)} className="muted hover:text-white" title="Move up">↑</button>
              <button onClick={() => move(i, 1)} className="muted hover:text-white" title="Move down">↓</button>
              <button onClick={() => duplicateBlock(block.id)} className="text-accent-cyan hover:underline">Duplicate</button>
              <button onClick={() => deleteBlock(block.id)} className="text-red-400 hover:underline">Delete</button>
            </div>
          </div>
          {expandedId === block.id && (
            <div className="mt-3 pt-3 border-t border-white/10">
              <BlockFields type={block.type} data={block.data} onSave={(data) => updateBlock(block.id, data)} />
            </div>
          )}
        </div>
      ))}

      {picking ? (
        <div className="glass p-4">
          <p className="text-sm font-semibold mb-3">Choose a block type</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {BLOCK_TYPES.map((bt) => (
              <button key={bt.type} onClick={() => addBlock(bt.type)} className="text-left rounded-xl border border-white/10 px-3 py-2 text-xs hover:bg-white/5">
                <span className="mr-1">{bt.icon}</span>{bt.label}
              </button>
            ))}
          </div>
          <button onClick={() => setPicking(false)} className="btn-secondary !py-1.5 !px-4 text-xs mt-3">Cancel</button>
        </div>
      ) : (
        <button onClick={() => setPicking(true)} className="btn-secondary w-full !py-3 text-sm">+ Add Content Block</button>
      )}
    </div>
  );
}

function defaultDataFor(type: string): Record<string, unknown> {
  switch (type) {
    case "heading": return { text: "New Heading" };
    case "paragraph": return { text: "" };
    case "definition": return { term: "", definition: "" };
    case "important_note": return { style: "important", text: "" };
    case "formula": return { title: "", formula: "", explanation: "" };
    case "image": return { url: "", altText: "", caption: "" };
    case "table": return { rows: [["Cell 1", "Cell 2"]] };
    case "comparison": return { title: "", columnA: "A", columnB: "B", rows: [{ a: "", b: "" }] };
    case "numerical_problem": return { problem: "", given: "", solution: "", answer: "" };
    case "key_points": return { points: [""] };
    case "list": return { ordered: false, items: [""] };
    case "accordion": return { title: "Viva Questions", items: [{ q: "", a: "" }] };
    case "flip_cards": return { cards: [{ front: "", back: "" }] };
    case "tabs": return { tabs: [{ label: "Theory", content: "" }] };
    case "youtube": return { videoId: "", title: "" };
    case "quiz": return { quizId: "" };
    case "code": return { code: "" };
    case "quote": return { text: "" };
    case "summary": return { text: "" };
    case "custom_html": return { html: "", css: "", js: "" };
    default: return {};
  }
}

// Renders the right small form for each block type, using a local draft
// state so the API is only hit on explicit Save.
function BlockFields({ type, data, onSave }: { type: string; data: Record<string, any>; onSave: (d: Record<string, unknown>) => void }) {
  const [draft, setDraft] = useState(data);

  function field(key: string, label: string, area = false) {
    return (
      <div className="mb-2">
        <label className="text-xs muted block mb-1">{label}</label>
        {area ? (
          <textarea rows={3} value={draft[key] || ""} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none focus:border-accent/50" />
        ) : (
          <input value={draft[key] || ""} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm outline-none focus:border-accent/50" />
        )}
      </div>
    );
  }

  return (
    <div>
      {type === "heading" && field("text", "Heading text")}
      {(type === "paragraph" || type === "quote" || type === "summary") && field("text", "Text", true)}
      {type === "definition" && (<>{field("term", "Term")}{field("definition", "Definition", true)}</>)}
      {type === "important_note" && (
        <>
          <div className="mb-2">
            <label className="text-xs muted block mb-1">Style</label>
            <select value={draft.style || "important"} onChange={(e) => setDraft({ ...draft, style: e.target.value })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm">
              <option value="important">Important</option>
              <option value="exam_tip">Exam Tip</option>
              <option value="viva_tip">Viva Tip</option>
              <option value="warning">Warning</option>
            </select>
          </div>
          {field("text", "Text", true)}
        </>
      )}
      {type === "formula" && (<>{field("title", "Title (optional)")}{field("formula", "Formula")}{field("explanation", "Explanation", true)}</>)}
      {type === "image" && (<>{field("url", "Image URL (upload via Media Library first)")}{field("altText", "Alt text")}{field("caption", "Caption")}</>)}
      {type === "numerical_problem" && (<>{field("problem", "Problem", true)}{field("given", "Given", true)}{field("solution", "Solution", true)}{field("answer", "Answer")}</>)}
      {type === "youtube" && (<>{field("videoId", "YouTube Video ID (e.g. dQw4w9WgXcQ)")}{field("title", "Title")}</>)}
      {type === "quiz" && field("quizId", "Quiz ID (create it under Admin → Quizzes first)")}
      {type === "code" && field("code", "Code", true)}
      {type === "custom_html" && (<>{field("html", "HTML", true)}{field("css", "CSS", true)}{field("js", "JavaScript", true)}</>)}
      {type === "key_points" && <ListEditor label="Points" items={draft.points || [""]} onChange={(items) => setDraft({ ...draft, points: items })} />}
      {type === "list" && <ListEditor label="Items" items={draft.items || [""]} onChange={(items) => setDraft({ ...draft, items })} />}
      {type === "comparison" && (
        <>
          {field("title", "Title")}
          {field("columnA", "Column A label")}
          {field("columnB", "Column B label")}
          <RowsEditor rows={draft.rows || []} onChange={(rows) => setDraft({ ...draft, rows })} />
        </>
      )}
      {type === "accordion" && (
        <>
          {field("title", "Section title")}
          <QAEditor items={draft.items || []} onChange={(items) => setDraft({ ...draft, items })} />
        </>
      )}
      {type === "flip_cards" && <CardsEditor cards={draft.cards || []} onChange={(cards) => setDraft({ ...draft, cards })} />}
      {type === "tabs" && <TabsEditor tabs={draft.tabs || []} onChange={(tabs) => setDraft({ ...draft, tabs })} />}
      {type === "table" && <TableEditor rows={draft.rows || [["", ""]]} onChange={(rows) => setDraft({ ...draft, rows })} />}

      <button onClick={() => onSave(draft)} className="btn-primary !py-1.5 !px-4 text-xs mt-2">Save Block</button>
    </div>
  );
}

function ListEditor({ label, items, onChange }: { label: string; items: string[]; onChange: (items: string[]) => void }) {
  return (
    <div className="mb-2">
      <label className="text-xs muted block mb-1">{label}</label>
      {items.map((it, i) => (
        <input
          key={i}
          value={it}
          onChange={(e) => { const copy = [...items]; copy[i] = e.target.value; onChange(copy); }}
          className="w-full mb-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm"
        />
      ))}
      <button onClick={() => onChange([...items, ""])} className="text-xs text-accent-cyan hover:underline">+ Add item</button>
    </div>
  );
}

function RowsEditor({ rows, onChange }: { rows: { a: string; b: string }[]; onChange: (rows: { a: string; b: string }[]) => void }) {
  return (
    <div className="mb-2">
      <label className="text-xs muted block mb-1">Rows</label>
      {rows.map((r, i) => (
        <div key={i} className="grid grid-cols-2 gap-2 mb-1">
          <input value={r.a} onChange={(e) => { const c = [...rows]; c[i] = { ...c[i], a: e.target.value }; onChange(c); }} className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
          <input value={r.b} onChange={(e) => { const c = [...rows]; c[i] = { ...c[i], b: e.target.value }; onChange(c); }} className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
        </div>
      ))}
      <button onClick={() => onChange([...rows, { a: "", b: "" }])} className="text-xs text-accent-cyan hover:underline">+ Add row</button>
    </div>
  );
}

function QAEditor({ items, onChange }: { items: { q: string; a: string }[]; onChange: (items: { q: string; a: string }[]) => void }) {
  return (
    <div className="mb-2">
      <label className="text-xs muted block mb-1">Questions & Answers</label>
      {items.map((it, i) => (
        <div key={i} className="mb-2 space-y-1">
          <input placeholder="Question" value={it.q} onChange={(e) => { const c = [...items]; c[i] = { ...c[i], q: e.target.value }; onChange(c); }} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
          <input placeholder="Answer" value={it.a} onChange={(e) => { const c = [...items]; c[i] = { ...c[i], a: e.target.value }; onChange(c); }} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
        </div>
      ))}
      <button onClick={() => onChange([...items, { q: "", a: "" }])} className="text-xs text-accent-cyan hover:underline">+ Add Q&A</button>
    </div>
  );
}

function CardsEditor({ cards, onChange }: { cards: { front: string; back: string }[]; onChange: (cards: { front: string; back: string }[]) => void }) {
  return (
    <div className="mb-2">
      <label className="text-xs muted block mb-1">Flip Cards</label>
      {cards.map((c, i) => (
        <div key={i} className="mb-2 grid grid-cols-2 gap-2">
          <input placeholder="Front" value={c.front} onChange={(e) => { const copy = [...cards]; copy[i] = { ...copy[i], front: e.target.value }; onChange(copy); }} className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
          <input placeholder="Back" value={c.back} onChange={(e) => { const copy = [...cards]; copy[i] = { ...copy[i], back: e.target.value }; onChange(copy); }} className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
        </div>
      ))}
      <button onClick={() => onChange([...cards, { front: "", back: "" }])} className="text-xs text-accent-cyan hover:underline">+ Add card</button>
    </div>
  );
}

function TabsEditor({ tabs, onChange }: { tabs: { label: string; content: string }[]; onChange: (tabs: { label: string; content: string }[]) => void }) {
  return (
    <div className="mb-2">
      <label className="text-xs muted block mb-1">Tabs</label>
      {tabs.map((t, i) => (
        <div key={i} className="mb-2 space-y-1">
          <input placeholder="Tab label" value={t.label} onChange={(e) => { const c = [...tabs]; c[i] = { ...c[i], label: e.target.value }; onChange(c); }} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
          <textarea placeholder="Tab content" rows={2} value={t.content} onChange={(e) => { const c = [...tabs]; c[i] = { ...c[i], content: e.target.value }; onChange(c); }} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
        </div>
      ))}
      <button onClick={() => onChange([...tabs, { label: "", content: "" }])} className="text-xs text-accent-cyan hover:underline">+ Add tab</button>
    </div>
  );
}

function TableEditor({ rows, onChange }: { rows: string[][]; onChange: (rows: string[][]) => void }) {
  const colCount = rows[0]?.length || 2;

  function setCell(r: number, c: number, value: string) {
    const copy = rows.map((row) => [...row]);
    copy[r][c] = value;
    onChange(copy);
  }
  function addRow() { onChange([...rows, Array(colCount).fill("")]); }
  function removeRow(r: number) { onChange(rows.filter((_, i) => i !== r)); }
  function addColumn() { onChange(rows.map((row) => [...row, ""])); }
  function removeColumn(c: number) { onChange(rows.map((row) => row.filter((_, i) => i !== c))); }

  return (
    <div className="mb-2">
      <label className="text-xs muted block mb-1">Table Rows & Columns</label>
      <div className="overflow-x-auto">
        <table className="w-full text-xs mb-2">
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td key={c} className="p-0.5">
                    <input value={cell} onChange={(e) => setCell(r, c, e.target.value)} className="w-full rounded bg-white/5 border border-white/10 px-2 py-1 text-xs" />
                  </td>
                ))}
                <td><button onClick={() => removeRow(r)} className="text-red-400 text-xs px-1">✕</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex gap-3">
        <button onClick={addRow} className="text-xs text-accent-cyan hover:underline">+ Add row</button>
        <button onClick={addColumn} className="text-xs text-accent-cyan hover:underline">+ Add column</button>
        {colCount > 1 && <button onClick={() => removeColumn(colCount - 1)} className="text-xs text-red-400 hover:underline">– Remove last column</button>}
      </div>
    </div>
  );
}
