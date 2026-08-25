export type AdminRole = "super_admin" | "content_admin" | "editor" | "support";

export interface PermissionRow {
  action: string;
  super_admin: boolean;
  content_admin: boolean;
  editor: boolean;
  support: boolean;
}

// Mirrors the server-side role checks in server/src/middleware/requireAdmin.ts
// (requireContentWrite / requireContentDelete / requireRole calls in each
// route file). Keep these two in sync if you change role rules.
export const PERMISSIONS: PermissionRow[] = [
  { action: "View content (subjects, lessons, media, etc.)", super_admin: true, content_admin: true, editor: true, support: true },
  { action: "Create / edit content (subjects, lessons, quizzes, YouTube, media)", super_admin: true, content_admin: true, editor: true, support: false },
  { action: "Publish / unpublish / schedule lessons", super_admin: true, content_admin: true, editor: true, support: false },
  { action: "Delete content", super_admin: true, content_admin: true, editor: false, support: false },
  { action: "Bulk actions (publish/archive/delete multiple)", super_admin: true, content_admin: true, editor: false, support: false },
  { action: "Manage enquiries & subscribers", super_admin: true, content_admin: true, editor: true, support: true },
  { action: "Send notifications to subscribers", super_admin: true, content_admin: true, editor: false, support: false },
  { action: "Edit Site Settings / Founder Profile", super_admin: true, content_admin: true, editor: false, support: false },
  { action: "Configure Chatbot", super_admin: true, content_admin: true, editor: false, support: false },
  { action: "Export / Import content", super_admin: true, content_admin: true, editor: false, support: false },
  { action: "Manage other admin users & roles", super_admin: true, content_admin: false, editor: false, support: false },
  { action: "View audit logs", super_admin: true, content_admin: false, editor: false, support: false },
];

// Simple role-based capability checks used across the admin UI.
export function canWrite(role: string | undefined): boolean {
  return role === "super_admin" || role === "content_admin" || role === "editor";
}
export function canDelete(role: string | undefined): boolean {
  return role === "super_admin" || role === "content_admin";
}
export function canManageSettings(role: string | undefined): boolean {
  return role === "super_admin" || role === "content_admin";
}
export function canManageUsers(role: string | undefined): boolean {
  return role === "super_admin";
}
