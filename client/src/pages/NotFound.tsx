import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-6 py-28 text-center">
      <div className="text-6xl mb-6">🧭</div>
      <h1 className="text-2xl font-extrabold mb-2">Looks like this concept hasn't been found.</h1>
      <p className="muted mb-8">The page you're looking for doesn't exist or may have moved.</p>
      <div className="flex justify-center gap-3">
        <Link to="/study" className="btn-primary">Back to Study</Link>
        <Link to="/" className="btn-secondary">Go Home</Link>
      </div>
    </div>
  );
}
