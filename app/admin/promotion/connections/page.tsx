"use client";

import { useEffect, useState } from "react";

type Connection = { platform: "x" | "reddit"; account_name: string; connected_at: string };
const platforms = [
  { id: "x", name: "X", detail: "Connect your X account to publish approved Utilora updates." },
  { id: "reddit", name: "Reddit", detail: "Connect Reddit to publish only in communities where promotion is permitted." },
] as const;

export default function SocialConnectionsPage() {
  const [token, setToken] = useState("");
  const [connections, setConnections] = useState<Connection[]>([]);
  const [message, setMessage] = useState("Checking your admin session…");
  const [busy, setBusy] = useState<string | null>(null);

  async function refresh(accessToken: string) {
    const response = await fetch("/api/social/status", { headers: { Authorization: "Bearer " + accessToken }, cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not check connections.");
    setConnections(data.connections || []);
    setMessage("Connection status updated.");
  }

  useEffect(() => {
    const saved = localStorage.getItem("utilora_admin_access_token") || "";
    if (!saved) { setMessage("Please sign in through the Utilora admin page first."); return; }
    setToken(saved);
    refresh(saved).catch(error => setMessage(error.message));
  }, []);

  async function connect(platform: "x" | "reddit") {
    setBusy(platform); setMessage("");
    try {
      const response = await fetch("/api/social/" + platform + "/connect", {
        method: "POST",
        headers: { Authorization: "Bearer " + token },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not start connection.");
      window.location.assign(data.authorizationUrl);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Connection failed.");
      setBusy(null);
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const connected = params.get("social_connected");
    const error = params.get("social_error");
    if (connected) setMessage(connected.toUpperCase() + " account connected successfully.");
    if (error) setMessage("Connection did not complete (" + error + "). Check the developer app settings and try again.");
  }, []);

  return (
    <main style={{ minHeight: "100vh", background: "#f5f7fb", color: "#172033", padding: "28px 16px", fontFamily: "Arial, sans-serif" }}>
      <div style={{ maxWidth: 850, margin: "0 auto" }}>
        <a href="/admin/promotion" style={{ color: "#2458d3" }}>← Promotion Center</a>
        <p style={{ color: "#53627a", fontSize: 13, fontWeight: 700, marginTop: 24 }}>UTILORA · SOCIAL CONNECTIONS</p>
        <h1 style={{ fontSize: 30, margin: "0 0 8px" }}>Connect social accounts</h1>
        <p style={{ color: "#53627a", lineHeight: 1.6 }}>Authorization happens on the official platform. Utilora stores access tokens encrypted on the server and never displays them here.</p>
        {platforms.map(platform => {
          const connected = connections.find(item => item.platform === platform.id);
          return <section key={platform.id} style={{ background: "#fff", border: "1px solid #e1e7f0", borderRadius: 14, padding: 20, margin: "16px 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <div><h2 style={{ margin: 0, fontSize: 21 }}>{platform.name}</h2><p style={{ color: "#53627a", marginBottom: 0 }}>{platform.detail}</p></div>
              <span style={{ fontSize: 13, fontWeight: 700, color: connected ? "#167344" : "#8a5b13" }}>{connected ? "Connected" : "Not connected"}</span>
            </div>
            {connected && <p style={{ marginBottom: 0 }}>Account: <strong>{connected.account_name}</strong></p>}
            <button disabled={!token || busy !== null} onClick={() => connect(platform.id)} style={{ marginTop: 16, border: 0, borderRadius: 9, padding: "11px 16px", color: "#fff", background: "#2458d3", fontWeight: 700, cursor: "pointer", opacity: !token || busy ? .6 : 1 }}>
              {busy === platform.id ? "Opening authorization…" : connected ? "Reconnect " + platform.name : "Connect " + platform.name}
            </button>
          </section>;
        })}
        <p role="status" style={{ color: "#53627a", background: "#fff", borderRadius: 10, padding: 14 }}>{message}</p>
        <p style={{ color: "#53627a", fontSize: 13, lineHeight: 1.6 }}>Posting is not automatic yet. We will add a publish action after both account connections and platform permissions are verified. Reddit posts must respect each subreddit’s rules and anti-spam policies.</p>
      </div>
    </main>
  );
}
