"use client";

import { useCallback, useEffect, useState } from "react";
import { getBackend2Url } from "../lib/api";

type Stats = {
  service: string;
  averageBpm: number;
  restingBpm: number;
  peakBpm: number;
  status: string;
  updatedAt: string;
};

export default function Backend2Stats() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(getBackend2Url("/api/stats"));
      if (!res.ok) {
        throw new Error(`Request failed with status ${res.status}`);
      }
      const data: Stats = await res.json();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load stats");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return (
    <div className="rounded-md border border-panel-border bg-background/60 px-4 py-3">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-foreground">
            Secondary backend stats
          </p>
          <p className="mt-0.5 text-xs text-muted">
            {stats ? `Source: ${stats.service} · ${stats.status}` : "Fetched from backend-2"}
          </p>
        </div>

        <button
          onClick={fetchStats}
          disabled={loading}
          className="shrink-0 rounded-full border border-panel-border px-3 py-1 text-xs text-foreground transition-colors hover:border-pulse-normal disabled:opacity-60"
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {error && (
        <p className="mt-3 text-xs text-pulse-high">
          Could not reach backend-2: {error}
        </p>
      )}

      {stats && !error && (
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded border border-panel-border bg-panel px-2 py-2">
            <p className="text-[11px] text-muted">Average</p>
            <p className="font-mono text-base font-medium text-foreground">
              {stats.averageBpm} <span className="text-[10px] text-muted">BPM</span>
            </p>
          </div>
          <div className="rounded border border-panel-border bg-panel px-2 py-2">
            <p className="text-[11px] text-muted">Resting</p>
            <p className="font-mono text-base font-medium text-foreground">
              {stats.restingBpm} <span className="text-[10px] text-muted">BPM</span>
            </p>
          </div>
          <div className="rounded border border-panel-border bg-panel px-2 py-2">
            <p className="text-[11px] text-muted">Peak</p>
            <p className="font-mono text-base font-medium text-foreground">
              {stats.peakBpm} <span className="text-[10px] text-muted">BPM</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
