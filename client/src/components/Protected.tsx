import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Protected({ children }: { children: React.ReactNode }) {
  const { admin, loading } = useAuth();
  if (loading) return <div className="p-10 text-center muted">Loading…</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
}
