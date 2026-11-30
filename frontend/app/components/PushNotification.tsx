"use client";

import { useEffect, useState } from "react";
import { getApiUrl } from "../lib/api";

type Status =
  | "idle"
  | "requesting"
  | "enabled"
  | "denied"
  | "unsupported"
  | "error";

type PushNotificationProps = {
  onEnabledChange?: (enabled: boolean) => void;
};

export default function PushNotification({
  onEnabledChange,
}: PushNotificationProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    onEnabledChange?.(status === "enabled");
  }, [status, onEnabledChange]);

  // Check whether browser already has a push subscription
  useEffect(() => {
    let cancelled = false;

    const syncExistingSubscription = async () => {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        if (!cancelled) setStatus("unsupported");
        return;
      }

      if (Notification.permission !== "granted") {
        return;
      }

      try {
        const registration = await navigator.serviceWorker.ready;
        const existingSubscription =
          await registration.pushManager.getSubscription();

          console.log("Existing subscription:", existingSubscription);

        if (existingSubscription && !cancelled) {
          setStatus("enabled");

          fetch(getApiUrl("/api/subscribe"), {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(existingSubscription),
          }).catch(console.error);
        }
      } catch (error) {
        console.error("Failed to check push subscription:", error);
      }
    };

    syncExistingSubscription();

    return () => {
      cancelled = true;
    };
  }, []);

  // ONE atomic toggle operation sequential flow
  const toggle = async () => {
    // Prevent overlapping execution
    if (processing) return;

    setProcessing(true);
    setStatus("requesting");

    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        setStatus("unsupported");
        return;
      }

      /*
       * =====================================================
       * DISABLE
       * =====================================================
       */
      if (status === "enabled") {
        const registration = await navigator.serviceWorker.ready;
        const existingSubscription =
          await registration.pushManager.getSubscription();

        if (existingSubscription) {
          // 1. Tell backend to remove subscription
          await fetch(getApiUrl("/api/subscribe"), {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              endpoint: existingSubscription.endpoint,
            }),
          });

          // 2. Remove subscription from browser push service
          await existingSubscription.unsubscribe();
        }

        setStatus("idle");
        return;
      }

      /*
       * =====================================================
       * ENABLE
       * =====================================================
       */
      const permission = await Notification.requestPermission();

      if (permission !== "granted") {
        setStatus("denied");
        return;
      }

      // 1. Register service worker if not present
      let registration =
        await navigator.serviceWorker.getRegistration("/sw.js");

      if (!registration) {
        registration = await navigator.serviceWorker.register("/sw.js");
      }

      // 2. Crucial: Wait for the SW to be active before subscribing
      const activeRegistration = await navigator.serviceWorker.ready;

      // 3. Check for active subscription
      let pushSubscription =
        await activeRegistration.pushManager.getSubscription();

      if (!pushSubscription) {
        const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
        if (!vapidKey) {
          throw new Error("NEXT_PUBLIC_VAPID_PUBLIC_KEY is missing");
        }

        const convertedVapidKey = urlBase64ToUint8Array(vapidKey);

        pushSubscription = await activeRegistration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: convertedVapidKey,
        });
      }

      // 4. Send subscription to backend
      await fetch(getApiUrl("/api/subscribe"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(pushSubscription),
      });

      setStatus("enabled");
    } catch (error) {
      console.error("Failed to change push notification state:", error);
      setStatus("error");
    } finally {
      // Release mutex lock once the full cycle completes
      setProcessing(false);
    }
  };

  return (
    <div className="flex items-center justify-between gap-4 rounded-md border border-panel-border bg-background/60 px-4 py-3">
      <div>
        <p className="text-sm text-foreground">Alert notifications</p>

        <p className="mt-0.5 text-xs text-muted">{describeStatus(status)}</p>
      </div>

      <button
        onClick={toggle}
        disabled={processing}
        className="shrink-0 rounded-full border border-panel-border px-4 py-1.5 text-xs text-foreground transition-colors hover:border-pulse-normal disabled:cursor-default disabled:opacity-60 disabled:hover:border-panel-border">
        {processing
          ? "Please wait..."
          : status === "enabled"
            ? "Disable notifications"
            : "Enable notifications"}
      </button>
    </div>
  );
}

function describeStatus(status: Status) {
  switch (status) {
    case "requesting":
      return "Updating notification settings…";

    case "enabled":
      return "You'll be notified of high heart rate alerts.";

    case "denied":
      return "Permission denied. Enable notifications in your browser settings to continue.";

    case "unsupported":
      return "This browser doesn't support push notifications.";

    case "error":
      return "Something went wrong. Try again.";

    default:
      return "Off — turn on to receive high heart rate alerts.";
  }
}

/**
 * Converts a Base64 URL-safe string to a Uint8Array suitable for PushManager VAPID keys.
 */
function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }

  return outputArray;
}
