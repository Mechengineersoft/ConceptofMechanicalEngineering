import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import SearchOverlay from "./SearchOverlay";

const links = [
  { to: "/", label: "Home" },
  { to: "/study", label: "Study" },
  { to: "/youtube", label: "YouTube" },
  { to: "/about", label: "About" },
  { to: "/resources", label: "Resources" },
  { to: "/bookmarks", label: "Bookmarks" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { theme, toggle } = useTheme();

  return (
    <>
      <header className="sticky top-0 z-40 backdrop-blur-xl">
        <div className="glass mx-3 mt-3 flex items-center justify-between gap-4 rounded-2xl px-4 py-3 md:mx-6 md:px-6">
          <Link to="/" className="flex flex-col leading-tight">
            <span className="text-sm md:text-base font-extrabold text-gradient">Concept of Mechanical Engineering</span>
            <span className="text-[10px] md:text-xs muted">by S M · An educational initiative by Mech Engineer Soft</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isActive ? "text-white bg-white/10" : "muted hover:text-white hover:bg-white/5"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button aria-label="Search" onClick={() => setSearchOpen(true)} className="badge hover:border-accent/40">
              🔍 <span className="hidden md:inline">Search</span>
              <span className="hidden md:inline text-[10px] opacity-60">Ctrl K</span>
            </button>
            <button aria-label="Toggle theme" onClick={toggle} className="badge hover:border-accent/40">
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
            <Link to="/study" className="hidden md:inline-flex btn-primary !px-4 !py-2 text-sm">
              Subscribe
            </Link>
            <button className="lg:hidden badge" onClick={() => setOpen((o) => !o)} aria-label="Menu">
              {open ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {open && (
          <div className="glass mx-3 mt-2 flex flex-col gap-1 rounded-2xl p-3 lg:hidden">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-3 text-sm font-medium ${isActive ? "bg-white/10 text-white" : "muted"}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </div>
        )}
      </header>
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
