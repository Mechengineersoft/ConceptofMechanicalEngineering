import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { api } from "../lib/api";
import GlassCard from "../components/GlassCard";

export default function Unsubscribe() {
  const [params] = useSearchParams();
  const [status, setStatus] = useState<"idle" | "done" | "error">("idle");
  const email = params.get("email") || "";

  async function unsubscribe() {
    try {
      await api.post("/subscribers/unsubscribe", { email });
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="mx-auto max-w-md px-6 py-24 text-center">
      <GlassCard className="p-8">
        {status === "idle" && (
          <>
            <p className="mb-4">Unsubscribe <strong>{email}</strong> from all updates?</p>
            <button onClick={unsubscribe} className="btn-primary">Unsubscribe</button>
          </>
        )}
        {status === "done" && <p className="text-emerald-400 font-medium">You've been unsubscribed.</p>}
        {status === "error" && <p className="text-red-400">Something went wrong — please try again.</p>}
        <Link to="/" className="btn-secondary inline-flex mt-6">Back to Home</Link>
      </GlassCard>
    </div>
  );
}
