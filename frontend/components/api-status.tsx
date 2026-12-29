"use client";

import { useEffect, useState } from "react";

type HealthResponse = {
  status?: string;
  api_version?: string;
  integrations?: {
    supabase_auth?: boolean;
    gemini?: boolean;
  };
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://earthsystem-ai-api-shaiksiddu1011-7864.vercel.app";

export default function ApiStatus() {
  const [state, setState] = useState<"checking" | "online" | "offline">("checking");
  const [health, setHealth] = useState<HealthResponse | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);

    fetch(`${API_BASE_URL}/api/v1/health`, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(`API returned ${response.status}`);
        return (await response.json()) as HealthResponse;
      })
      .then((data) => {
        if (data.status !== "ok") throw new Error("Unexpected API health response");
        setHealth(data);
        setState("online");
      })
      .catch(() => setState("offline"))
      .finally(() => window.clearTimeout(timeout));

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  const label =
    state === "checking" ? "Checking API…" :
    state === "online" ? "API connected" : "API unavailable";

  return (
    <div className={`api-status api-${state}`} role="status" aria-live="polite">
      <span className="api-status-dot" />
      <span>{label}</span>
      {state === "online" && health && (
        <span className="api-status-detail">
          Supabase {health.integrations?.supabase_auth ? "configured" : "not configured"} ·
          Gemini {health.integrations?.gemini ? "configured" : "not configured"}
        </span>
      )}
    </div>
  );
}
