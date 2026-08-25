import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../../lib/api";
import type { Lesson, Subject, Unit, Topic, Subtopic } from "../../lib/types";
import BlockEditor from "../../components/admin/BlockEditor";
import ContentBlockRenderer from "../../components/ContentBlockRenderer";
import GlassCard from "../../components/GlassCard";
import { useFocusTrap } from "../../lib/useFocusTrap";

export default function AdminLessonEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [subtopics, setSubtopics] = useState<Subtopic[]>([]);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [preview, setPreview] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const [scheduleDate, setScheduleDate] = useState("");
  const [showVersions, setShowVersions] = useState(false);
  const [versions, setVersions] = useState<any[]>([]);
  const [showChecklist, setShowChecklist] = useState(false);
  const [pendingAction, setPendingAction] = useState<"publish" | "schedule" | null>(null);
  const scheduleTrapRef = useFocusTrap(showSchedule, () => setShowSchedule(false));
  const versionsTrapRef = useFocusTrap(showVersions, () => setShowVersions(false));
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function loadLesson() {
    const data = await api.get<Lesson>(`/lessons/${id}/full`);
    setLesson(data);
  }

  useEffect(() => { if (id) loadLesson(); }, [id]);
  useEffect(() => { api.get<Subject[]>("/subjects").then(setSubjects); }, []);
  useEffect(() => { if (lesson?.subjectId) api.get<Unit[]>(`/units?subjectId=${lesson.subjectId}`).then(setUnits); }, [lesson?.subjectId]);
  useEffect(() => { if (lesson?.unitId) api.get<Topic[]>(`/topics?unitId=${lesson.unitId}`).then(setTopics); }, [lesson?.unitId]);
  useEffect(() => { if (lesson?.topicId) api.get<Subtopic[]>(`/subtopics?topicId=${lesson.topicId}`).then(setSubtopics); }, [lesson?.topicId]);

  function updateField(patch: Partial<Lesson>) {
    if (!lesson) return;
    const updated = { ...lesson, ...patch };
    setLesson(updated);
    setSaveStatus("saving");
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      await api.patch(`/lessons/${lesson.id}`, patch);
      setSaveStatus("saved");
    }, 700);
  }

  async function publish() {
    if (!lesson) return;
    await api.post(`/lessons/${lesson.id}/publish`, {});
    loadLesson();
  }

  async function schedulePublish() {
    if (!lesson || !scheduleDate) return;
    await api.post(`/lessons/${lesson.id}/publish`, { scheduledAt: scheduleDate });
    setShowSchedule(false);
    loadLesson();
  }

  async function loadVersions() {
    if (!lesson) return;
    const rows = await api.get<any[]>(`/lessons/${lesson.id}/versions`);
    setVersions(rows);
    setShowVersions(true);
  }

  async function restoreVersion(versionId: number) {
    if (!lesson) return;
    if (!confirm("Restore this version? The current content will be saved as a new version first, so this is reversible.")) return;
    await api.post(`/lessons/${lesson.id}/versions/${versionId}/restore`, {});
    setShowVersions(false);
    loadLesson();
  }
  async function unpublish() {
    if (!lesson) return;
    await api.post(`/lessons/${lesson.id}/unpublish`, {});
    loadLesson();
  }

  if (!lesson) return <div className="muted">Loading…</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <button onClick={() => navigate("/admin/lessons")} className="text-sm muted hover:text-white">← Back to Lessons</button>
        <div className="flex items-center gap-3">
          <span className="text-xs muted">
            {saveStatus === "saving" ? "Saving…" : saveStatus === "saved" ? "Saved" : ""}
          </span>
          <span className={`badge !text-[10px] ${lesson.status === "published" ? "!text-emerald-400" : ""}`}>{lesson.status}</span>
          <button onClick={() => setPreview((p) => !p)} className="btn-secondary !px-4 !py-2 text-sm">{preview ? "Edit" : "Preview"}</button>
          <button onClick={loadVersions} className="btn-secondary !px-4 !py-2 text-sm">History</button>
          {lesson.status === "published" ? (
            <button onClick={unpublish} className="btn-secondary !px-4 !py-2 text-sm">Unpublish</button>
          ) : (
            <>
              <button onClick={() => { setPendingAction("schedule"); setShowChecklist(true); }} className="btn-secondary !px-4 !py-2 text-sm">Schedule</button>
              <button onClick={() => { setPendingAction("publish"); setShowChecklist(true); }} className="btn-primary !px-4 !py-2 text-sm">Publish Now</button>
            </>
          )}
        </div>
      </div>

      {showChecklist && (
        <PublishChecklist
          lesson={lesson}
          onCancel={() => setShowChecklist(false)}
          onConfirm={() => {
            setShowChecklist(false);
            if (pendingAction === "schedule") setShowSchedule(true);
            else publish();
          }}
        />
      )}

      {showSchedule && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setShowSchedule(false)}>
          <GlassCard ref={scheduleTrapRef as any} className="p-6 w-full max-w-sm depth-3" hover={false} onClick={(e: any) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Schedule publication">
            <p className="font-semibold mb-3">Schedule Publication</p>
            <input type="datetime-local" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm mb-4" />
            <div className="flex gap-3">
              <button onClick={schedulePublish} className="btn-primary flex-1 !py-2 text-sm">Schedule</button>
              <button onClick={() => setShowSchedule(false)} className="btn-secondary flex-1 !py-2 text-sm">Cancel</button>
            </div>
          </GlassCard>
        </div>
      )}

      {showVersions && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setShowVersions(false)}>
          <GlassCard ref={versionsTrapRef as any} className="p-6 w-full max-w-lg depth-3 max-h-[80vh] overflow-y-auto" hover={false} onClick={(e: any) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Version history">
            <p className="font-semibold mb-3">Version History</p>
            <div className="space-y-2">
              {versions.map((v) => (
                <div key={v.id} className="flex items-center justify-between border border-white/10 rounded-lg px-3 py-2">
                  <span className="text-xs muted">{new Date(v.editedAt).toLocaleString()}</span>
                  <button onClick={() => restoreVersion(v.id)} className="text-accent-cyan text-xs hover:underline">Restore</button>
                </div>
              ))}
              {versions.length === 0 && <p className="muted text-sm">No previous versions yet — versions are saved automatically each time you edit lesson settings.</p>}
            </div>
            <button onClick={() => setShowVersions(false)} className="btn-secondary w-full !py-2 text-sm mt-4">Close</button>
          </GlassCard>
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div>
          <input
            value={lesson.title}
            onChange={(e) => updateField({ title: e.target.value })}
            className="w-full text-2xl font-extrabold bg-transparent border-b border-white/10 pb-2 mb-6 outline-none focus:border-accent/50"
          />

          {preview ? (
            <GlassCard className="p-6 lesson-prose" hover={false}>
              {(lesson.blocks || []).map((b) => <ContentBlockRenderer key={b.id} block={b} />)}
              {(lesson.blocks || []).length === 0 && <p className="muted">No content blocks yet — switch back to Edit to add some.</p>}
            </GlassCard>
          ) : (
            <BlockEditor lessonId={lesson.id} blocks={lesson.blocks || []} onChange={loadLesson} />
          )}
        </div>

        <aside className="space-y-4">
          <GlassCard className="p-5" hover={false}>
            <p className="text-xs uppercase tracking-wide muted mb-3">Lesson Settings</p>
            <div className="space-y-3 text-sm">
              <div>
                <label className="text-xs muted block mb-1">Short Description</label>
                <textarea rows={2} value={lesson.shortDescription || ""} onChange={(e) => updateField({ shortDescription: e.target.value })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs muted block mb-1">Subject</label>
                <select value={lesson.subjectId} onChange={(e) => updateField({ subjectId: Number(e.target.value), unitId: undefined, topicId: undefined, subtopicId: undefined })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm">
                  {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs muted block mb-1">Unit</label>
                <select value={lesson.unitId || ""} onChange={(e) => updateField({ unitId: e.target.value ? Number(e.target.value) : undefined })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm">
                  <option value="">—</option>
                  {units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs muted block mb-1">Topic</label>
                <select value={lesson.topicId || ""} onChange={(e) => updateField({ topicId: e.target.value ? Number(e.target.value) : undefined })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm">
                  <option value="">—</option>
                  {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs muted block mb-1">Subtopic</label>
                <select value={lesson.subtopicId || ""} onChange={(e) => updateField({ subtopicId: e.target.value ? Number(e.target.value) : undefined })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm">
                  <option value="">—</option>
                  {subtopics.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs muted block mb-1">Difficulty</label>
                <select value={lesson.difficulty || "beginner"} onChange={(e) => updateField({ difficulty: e.target.value })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm">
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
              <div>
                <label className="text-xs muted block mb-1">Reading Time (min)</label>
                <input type="number" value={lesson.readingTime || 5} onChange={(e) => updateField({ readingTime: Number(e.target.value) })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs muted block mb-1">Author</label>
                <input value={lesson.author || ""} onChange={(e) => updateField({ author: e.target.value })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs muted block mb-1">Visibility</label>
                <select value={lesson.visibility} onChange={(e) => updateField({ visibility: e.target.value })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm">
                  <option value="free">Free</option>
                  <option value="paid">Paid</option>
                  <option value="members_only">Members Only</option>
                  <option value="coming_soon">Coming Soon</option>
                </select>
              </div>
              <div>
                <label className="text-xs muted block mb-1">Revision Tag</label>
                <select value={lesson.revisionTag || "regular"} onChange={(e) => updateField({ revisionTag: e.target.value as any })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm">
                  <option value="regular">Regular</option>
                  <option value="important">Important</option>
                  <option value="revision">Revision</option>
                  <option value="exam_focus">Exam Focus</option>
                  <option value="viva_focus">Viva Focus</option>
                </select>
              </div>
              <div>
                <label className="text-xs muted block mb-1">Order (within topic/subject)</label>
                <input type="number" value={lesson.order ?? 0} onChange={(e) => updateField({ order: Number(e.target.value) })} className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm" />
              </div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={lesson.featured} onChange={(e) => updateField({ featured: e.target.checked })} /> Featured</label>
            </div>
          </GlassCard>
        </aside>
      </div>
    </div>
  );
}

function PublishChecklist({ lesson, onCancel, onConfirm }: { lesson: Lesson; onCancel: () => void; onConfirm: () => void }) {
  const trapRef = useFocusTrap(true, onCancel);
  const checks = [
    { label: "Title is set and descriptive", pass: !!lesson.title && lesson.title.trim().length > 3 && lesson.title !== "Untitled Lesson" },
    { label: "Short description is filled in", pass: !!lesson.shortDescription && lesson.shortDescription.trim().length > 10 },
    { label: "At least one content block added", pass: (lesson.blocks || []).length > 0 },
    { label: "Assigned to a Subject", pass: !!lesson.subjectId },
    { label: "Reading time set", pass: !!lesson.readingTime && lesson.readingTime > 0 },
  ];
  const required = checks.filter((c) => !c.pass);
  const canPublish = required.length === 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={onCancel} role="dialog" aria-modal="true" aria-label="Publish checklist">
      <div ref={trapRef} className="glass p-6 w-full max-w-md depth-3" onClick={(e) => e.stopPropagation()}>
        <p className="font-semibold mb-4">Before you publish…</p>
        <ul className="space-y-2 mb-5">
          {checks.map((c) => (
            <li key={c.label} className={`flex items-center gap-2 text-sm ${c.pass ? "text-emerald-400" : "text-amber-400"}`}>
              <span>{c.pass ? "✅" : "⚠️"}</span> {c.label}
            </li>
          ))}
        </ul>
        {!canPublish && <p className="text-xs muted mb-4">You can still publish with warnings, but addressing these first usually means a better lesson for students.</p>}
        <div className="flex gap-3">
          <button onClick={onConfirm} className="btn-primary flex-1 !py-2 text-sm">{canPublish ? "Publish" : "Publish Anyway"}</button>
          <button onClick={onCancel} className="btn-secondary flex-1 !py-2 text-sm">Go Back &amp; Fix</button>
        </div>
      </div>
    </div>
  );
}
