"use client";

import { useEffect, useState } from "react";

const FUNCTION_URL = "https://fngsuosmsfluqnwxdmpx.supabase.co/functions/v1/utilora-daily-push";
const VAPID_PUBLIC_KEY = "BFHSqmzCxN3_cQWB4nsnKVx9JilFEYG5CP1hrOKGum2IXxHiQdGzq9DV8UcVW17kwNLqq-xOV_eceWCLZrzC8Jc";

function applicationServerKey(value: string) {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

export default function DailyNotifications() {
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const available = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
    setSupported(available);
    if (!available || Notification.permission !== "granted") return;
    let cancelled = false;
    navigator.serviceWorker.register("/sw.js")
      .then((registration) => registration.pushManager.getSubscription())
      .then((subscription) => {
        if (!cancelled) setEnabled(Boolean(subscription));
      })
      .catch(() => {
        if (!cancelled) setMessage("Notifications could not be checked in this browser.");
      });
    return () => { cancelled = true; };
  }, []);

  const enable = async () => {
    if (!supported || busy) return;
    setBusy(true);
    setMessage("");
    let subscription: PushSubscription | null = null;
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setMessage(permission === "denied" ? "Notifications are blocked in browser settings." : "Allow notifications to receive one useful daily update.");
        return;
      }
      const registration = await navigator.serviceWorker.register("/sw.js");
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: applicationServerKey(VAPID_PUBLIC_KEY),
      });
      const response = await fetch(FUNCTION_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "subscribe",
          endpoint: subscription.endpoint,
          expirationTime: subscription.expirationTime,
          keys: subscription.toJSON().keys,
        }),
      });
      if (!response.ok) throw new Error("Could not save your notification preference.");
      setEnabled(true);
      setMessage("Daily notifications are enabled. You can turn them off anytime.");
    } catch {
      if (subscription) await subscription.unsubscribe().catch(() => false);
      setMessage("Could not enable notifications. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const registration = await navigator.serviceWorker.getRegistration("/");
      const subscription = await registration?.pushManager.getSubscription();
      if (subscription) {
        const response = await fetch(FUNCTION_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "unsubscribe", endpoint: subscription.endpoint }),
        });
        if (!response.ok) throw new Error("Could not update notification settings.");
        await subscription.unsubscribe();
      }
      setEnabled(false);
      setMessage("Daily notifications are turned off.");
    } catch {
      setMessage("Could not turn notifications off. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-5 max-w-[535px] rounded-2xl border border-white/15 bg-white/[0.08] p-4 backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold text-white">Daily useful updates</p>
          <p className="mt-1 text-xs leading-5 text-[#c1d2c6]">Get one helpful Utilora tip each day. No spam.</p>
        </div>
        {supported ? (
          enabled ? (
            <button type="button" onClick={disable} disabled={busy} className="rounded-xl border border-white/25 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/10 disabled:opacity-60">
              {busy ? "Please wait…" : "Turn off"}
            </button>
          ) : (
            <button type="button" onClick={enable} disabled={busy} className="rounded-xl bg-[#b7ed72] px-4 py-2.5 text-xs font-extrabold text-[#173a28] transition hover:bg-[#c8f58e] disabled:opacity-60">
              {busy ? "Enabling…" : "Allow daily notifications"}
            </button>
          )
        ) : (
          <span className="rounded-xl border border-white/20 px-3 py-2 text-xs font-semibold text-[#d5e2d8]">Not supported here</span>
        )}
      </div>
      {message && <p role="status" aria-live="polite" className="mt-3 text-xs leading-5 text-[#d5e8d9]">{message}</p>}
    </div>
  );
}
