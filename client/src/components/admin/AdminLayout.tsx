import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const nav = [
  { section: "", items: [{ to: "/admin", label: "Dashboard", icon: "📊", end: true }] },
  {
    section: "Learning Content",
    items: [
      { to: "/admin/categories", label: "Categories", icon: "🗂" },
      { to: "/admin/programs", label: "Programs", icon: "🎓" },
      { to: "/admin/subjects", label: "Subjects", icon: "📘" },
      { to: "/admin/units", label: "Units", icon: "📦" },
      { to: "/admin/topics", label: "Topics", icon: "🧩" },
      { to: "/admin/subtopics", label: "Subtopics", icon: "🔹" },
      { to: "/admin/lessons", label: "Lessons", icon: "📄" },
      { to: "/admin/quizzes", label: "Quizzes", icon: "❓" },
      { to: "/admin/formula-sheet", label: "Formula Sheet", icon: "📐" },
      { to: "/admin/question-bank", label: "Question Bank", icon: "🎤" },
    ],
  },
  {
    section: "Media & Lectures",
    items: [
      { to: "/admin/media", label: "Media Library", icon: "🖼" },
      { to: "/admin/youtube", label: "YouTube Videos", icon: "▶️" },
    ],
  },
  {
    section: "Audience",
    items: [
      { to: "/admin/subscribers", label: "Subscribers", icon: "📧" },
      { to: "/admin/enquiries", label: "Enquiries", icon: "✉️" },
      { to: "/admin/notifications", label: "Notifications", icon: "📣" },
      { to: "/admin/testimonials", label: "Testimonials", icon: "💬" },
    ],
  },
  {
    section: "Website",
    items: [
      { to: "/admin/founder", label: "Founder Profile", icon: "🧑‍🏫" },
      { to: "/admin/settings", label: "Site Settings", icon: "⚙️" },
      { to: "/admin/analytics", label: "Analytics", icon: "📈" },
      { to: "/admin/data-tools", label: "Export / Import", icon: "📦" },
    ],
  },
  {
    section: "AI",
    items: [
      { to: "/admin/chatbot", label: "Chatbot", icon: "🤖" },
      { to: "/admin/content-gaps", label: "Content Gaps", icon: "🕳" },
    ],
  },
  {
    section: "System",
    items: [
      { to: "/admin/users", label: "Admin Users", icon: "👤", roles: ["super_admin"] },
      { to: "/admin/permissions", label: "Roles & Permissions", icon: "🔐" },
      { to: "/admin/audit-logs", label: "Audit Logs", icon: "🧾", roles: ["super_admin"] },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 shrink-0 glass !rounded-none border-r border-white/10 p-4 hidden md:flex flex-col">
        <div className="mb-6">
          <p className="font-extrabold text-gradient text-sm">Mech Engineer Soft</p>
          <p className="text-xs muted">Admin CMS</p>
        </div>
        <nav className="flex-1 overflow-y-auto space-y-5">
          {nav.map((group) => {
            const visibleItems = group.items.filter((item: any) => !item.roles || item.roles.includes(admin?.role));
            if (!visibleItems.length) return null;
            return (
              <div key={group.section}>
                {group.section && <p className="text-[10px] uppercase tracking-wide muted mb-1 px-2">{group.section}</p>}
                <div className="space-y-0.5">
                  {visibleItems.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={(item as any).end}
                      className={({ isActive }) =>
                        `flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${isActive ? "bg-white/10 text-white" : "muted hover:text-white hover:bg-white/5"}`
                      }
                    >
                      <span>{item.icon}</span>{item.label}
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>
        <div className="pt-4 border-t border-white/10 mt-4">
          <p className="text-xs muted mb-2">{admin?.name} · {admin?.role}</p>
          <button onClick={async () => { await logout(); navigate("/admin/login"); }} className="btn-secondary w-full !py-2 text-xs">Logout</button>
        </div>
      </aside>
      <main className="flex-1 p-4 md:p-8 overflow-x-hidden">{children}</main>
    </div>
  );
}
