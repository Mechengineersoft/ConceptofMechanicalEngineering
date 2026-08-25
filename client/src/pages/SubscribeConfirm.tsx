import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { api } from "../lib/api";
import GlassCard from "../components/GlassCard";

export default function SubscribeConfirm() {
  const [params] = useSearchParams();
  const [status, setStatus] = useState<"loading" | "done" | "error">("loading");

  useEffect(() => {
    const token = params.get("token");
    if (!token) { setStatus("error"); return; }
    api.get(`/subscribers/confirm/${token}`).then(() => setStatus("done")).catch(() => setStatus("error"));
  }, [params]);

  return (
    <div className="mx-auto max-w-md px-6 py-24 text-center">
      <GlassCard className="p-8">
        {status === "loading" && <p className="muted">Confirming your subscription…</p>}
        {status === "done" && <><div className="text-4xl mb-3">✅</div><p className="font-semibold">You're subscribed!</p><p className="muted text-sm mt-1">You'll get updates on new study material and lectures.</p></>}
        {status === "error" && <><div className="text-4xl mb-3">⚠️</div><p className="font-semibold">This confirmation link is invalid or expired.</p></>}
        <Link to="/" className="btn-primary inline-flex mt-6">Back to Home</Link>
      </GlassCard>
    </div>
  );
}
