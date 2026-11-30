"use client";

import { useEffect, useState } from "react";
import Backend2Stats from "./components/Backend2Stats";
import HeartbeatTrace from "./components/HeartbeatTrace";
import PushNotification from "./components/PushNotification";
import { playAlertTone } from "./lib/alertSound";
import { getApiUrl } from "./lib/api";

type Reading = {
  bpm: number;
  label: string;
};

const NORMAL: Reading = { bpm: 80, label: "Normal" };
const HIGH: Reading = { bpm: 140, label: "High" };

export default function Home() {
  const [reading, setReading] = useState<Reading>(NORMAL);
  const [sending, setSending] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  const sendHeartRate = async (next: Reading) => {
    setReading(next);
    setSending(true);

    try {
      await fetch(getApiUrl("/api/heart-rate"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ heartRate: next.bpm }),
      });
    } finally {
      setSending(false);
    }
  };

  const alert = reading.bpm >= 100;

  useEffect(() => {
    if (!("serviceWorker" in navigator) || !notificationsEnabled) return;

    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === "HEART_RATE_ALERT") {
        playAlertTone();
      }
    };

    navigator.serviceWorker.addEventListener("message", onMessage);
    return () =>
      navigator.serviceWorker.removeEventListener("message", onMessage);
  }, [notificationsEnabled]);

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <h1 className="text-xl font-medium text-foreground">
          Heart rate monitor
        </h1>
        <p className="mt-1 text-sm text-muted">
          Send test readings to the connected device and confirm alerts fire
          correctly.
        </p>

        <div className="mt-8 rounded-lg border border-panel-border bg-panel p-6">
          <div className="flex items-baseline gap-2">
            <span
              className="font-mono text-6xl font-medium tabular-nums transition-colors"
              style={{
                color: alert ? "var(--pulse-high)" : "var(--pulse-normal)",
              }}>
              {reading.bpm}
            </span>
            <span className="text-sm text-muted">BPM</span>
            <span
              className="ml-auto rounded-full px-2.5 py-1 text-xs"
              style={{
                color: alert ? "var(--pulse-high)" : "var(--pulse-normal)",
                backgroundColor: alert
                  ? "color-mix(in srgb, var(--pulse-high) 15%, transparent)"
                  : "color-mix(in srgb, var(--pulse-normal) 15%, transparent)",
              }}>
              {reading.label}
            </span>
          </div>

          <div className="mt-5">
            <HeartbeatTrace bpm={reading.bpm} alert={alert} />
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              onClick={() => sendHeartRate(NORMAL)}
              disabled={sending}
              className="rounded-md border border-panel-border py-2.5 text-sm text-foreground transition-colors hover:border-pulse-normal disabled:opacity-60">
              Set normal (80)
            </button>
            <button
              onClick={() => sendHeartRate(HIGH)}
              disabled={sending}
              className="rounded-md border border-panel-border py-2.5 text-sm text-foreground transition-colors hover:border-pulse-high disabled:opacity-60">
              Simulate high (140)
            </button>
          </div>
        </div>

        <div className="mt-4">
          <PushNotification onEnabledChange={setNotificationsEnabled} />
        </div>

        <div className="mt-4">
          <Backend2Stats />
        </div>
      </div>
    </main>
  );
}
