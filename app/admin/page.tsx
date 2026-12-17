"use client";

import { useEffect, useState } from "react";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const ADMIN_EMAIL = "mantukumar84140926@gmail.com";

type Proposal = {
  id: number;
  proposal_type: string;
  page_url: string;
  target_url: string | null;
  proposed_value: string | null;
  reason: string | null;
  priority_score: number;
  status: string;
  created_at: string;
};

export default function SeoApprovalsPage() {
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"login" | "verify" | "dashboard">("login");
  const [token, setToken] = useState("");
  const [items, setItems] = useState<Proposal[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [autoPublish, setAutoPublish] = useState(false);
  const [minScore, setMinScore] = useState(75);

  async function requestCode() {
    setBusy(true); setMessage("");
    try {
      if (email.trim().toLowerCase() !== ADMIN_EMAIL) throw new Error("This email is not on the admin allowlist.");
      const redirectUrl = `${window.location.origin}/admin`;
      const res = await fetch(`${SUPABASE_URL}/auth/v1/otp?redirect_to=${encodeURIComponent(redirectUrl)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY },
        body: JSON.stringify({ email: ADMIN_EMAIL, create_user: true }),
      });
      if (!res.ok) throw new Error((await res.json()).msg || "Could not send sign-in code.");
      setStep("verify"); setMessage("A one-time sign-in code has been sent. Check your email.");
    } catch (e) { setMessage(e instanceof Error ? e.message : "Sign-in failed."); }
    finally { setBusy(false); }
  }

  async function verifyCode() {
    setBusy(true); setMessage("");
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY },
        body: JSON.stringify({ type: "email", email: ADMIN_EMAIL, token: code.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.access_token) throw new Error(data.msg || data.message || "Invalid or expired code.");
      if ((data.user?.email || "").toLowerCase() !== ADMIN_EMAIL) throw new Error("This account is not authorized.");
      setToken(data.access_token);
      localStorage.setItem("utilora_admin_access_token", data.access_token);
      setStep("dashboard");
      await loadProposals(data.access_token);
      await loadSettings(data.access_token);
    } catch (e) { setMessage(e instanceof Error ? e.message : "Verification failed."); }
    finally { setBusy(false); }
  }

  async function loadProposals(accessToken = token) {
    setBusy(true); setMessage("");
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/utilora_seo_change_proposals?select=id,proposal_type,page_url,target_url,proposed_value,reason,priority_score,status,created_at&status=eq.pending&order=priority_score.desc,created_at.desc`, {
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || "Could not load approvals.");
      setItems(data);
    } catch (e) { setMessage(e instanceof Error ? e.message : "Could not load approvals."); }
    finally { setBusy(false); }
  }

  async function loadSettings(accessToken = token) {
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/utilora-seo-publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({ action: "get_settings" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load auto-publish settings.");
      setAutoPublish(Boolean(data.settings.enabled));
      setMinScore(Number(data.settings.min_priority_score) || 75);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not load auto-publish settings.");
    }
  }

  async function saveSettings() {
    setBusy(true); setMessage("");
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/utilora-seo-publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: "update_settings", enabled: autoPublish, min_priority_score: minScore }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save settings.");
      setAutoPublish(Boolean(data.settings.enabled));
      setMinScore(Number(data.settings.min_priority_score));
      setMessage(data.settings.enabled ? "Safe auto-publishing enabled. Only validated internal links meeting the priority threshold can publish." : "Auto-publishing is paused.");
    } catch (e) { setMessage(e instanceof Error ? e.message : "Settings update failed."); }
    finally { setBusy(false); }
  }

  async function review(id: number, status: "approved" | "rejected") {
    setBusy(true); setMessage("");
    try {
      if (status === "approved") {
        const res = await fetch(`${SUPABASE_URL}/functions/v1/utilora-seo-publish`, {
          method: "POST",
          headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ action: "approve_and_publish", proposal_id: id }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || "Could not publish this proposal.");
        setItems((current) => current.filter((item) => item.id !== id));
        setMessage("Internal link published to Utilora. It will appear on the page after cache revalidation.");
      } else {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/utilora_seo_change_proposals?id=eq.${id}&status=eq.pending`, {
          method: "PATCH",
          headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}`, "Content-Type": "application/json", Prefer: "return=minimal" },
          body: JSON.stringify({ status: "rejected", reviewed_at: new Date().toISOString(), reviewed_by: ADMIN_EMAIL }),
        });
        if (!res.ok) { const data = await res.json(); throw new Error(data.message || "Could not reject proposal."); }
        setItems((current) => current.filter((item) => item.id !== id));
        setMessage("Proposal rejected.");
      }
    } catch (e) { setMessage(e instanceof Error ? e.message : "Review failed."); }
    finally { setBusy(false); }
  }

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const linkedToken = hash.get("access_token");
    const tokenType = hash.get("token_type");
    if (linkedToken && tokenType === "bearer") {
      localStorage.setItem("utilora_admin_access_token", linkedToken);
      window.history.replaceState({}, document.title, window.location.pathname);
      setToken(linkedToken); setStep("dashboard");
      void loadProposals(linkedToken); void loadSettings(linkedToken);
      return;
    }
    const saved = localStorage.getItem("utilora_admin_access_token");
    if (saved) { setToken(saved); setStep("dashboard"); void loadProposals(saved); void loadSettings(saved); }
  }, []);

  function signOut() {
    localStorage.removeItem("utilora_admin_access_token");
    setToken(""); setItems([]); setStep("login"); setMessage("Signed out.");
  }

  return (
    <main style={{ minHeight: "100vh", background: "#f5f7fb", color: "#172033", padding: "32px 16px", fontFamily: "Arial, sans-serif" }}>
      <div style={{ maxWidth: 980, margin: "0 auto" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, marginBottom: 28 }}>
          <div><p style={{ color: "#53627a", fontSize: 13, margin: 0 }}>UTILORA · SEO CONTROL CENTER</p><h1 style={{ fontSize: 28, margin: "8px 0" }}>SEO Approval Queue</h1><p style={{ color: "#53627a", margin: 0 }}>Review suggested internal links before taking action.</p></div>
          {step === "dashboard" && <button onClick={signOut} style={secondary}>Sign out</button>}
        </header>

        {step !== "dashboard" ? (
          <section style={panel}>
            <h2 style={{ marginTop: 0 }}>{step === "login" ? "Admin sign in" : "Verify your email"}</h2>
            <p style={{ color: "#53627a", lineHeight: 1.6 }}>Only the approved admin email can access this page. Sign in with a one-time code sent to your inbox.</p>
            {step === "login" ? <><label style={label}>Admin email</label><input value={email} onChange={(e) => setEmail(e.target.value)} type="email" style={field} autoComplete="email" /><button disabled={busy} onClick={requestCode} style={primary}>{busy ? "Sending…" : "Send sign-in code"}</button></> : <><label style={label}>6-digit email code</label><input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" style={field} placeholder="Enter the code from your email" /><button disabled={busy || code.trim().length < 6} onClick={verifyCode} style={primary}>{busy ? "Verifying…" : "Verify and open dashboard"}</button><button onClick={() => setStep("login")} style={secondary}>Back</button></>}
            {message && <p role="status" style={{ color: "#34445f", marginBottom: 0 }}>{message}</p>}
          </section>
        ) : (
          <>
            <section style={{ ...panel, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
              <div><strong>{items.length} pending proposals</strong><p style={{ margin: "6px 0 0", color: "#53627a", fontSize: 14 }}>Approval records the decision only. No site content or links are changed automatically.</p></div>
              <button disabled={busy} onClick={() => loadProposals()} style={secondary}>Refresh queue</button>
            </section>
            <section style={panel}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                <div>
                  <strong>Safe automatic publishing</strong>
                  <p style={{ margin: "6px 0 0", color: "#53627a", fontSize: 14, lineHeight: 1.5 }}>
                    When enabled, the daily SEO audit can publish only high-confidence internal links after URL, sitemap and page checks. Titles, metadata and page copy are never auto-edited.
                  </p>
                </div>
                <label style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700 }}>
                  <input type="checkbox" checked={autoPublish} onChange={(e) => setAutoPublish(e.target.checked)} />
                  {autoPublish ? "Enabled" : "Paused"}
                </label>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginTop: 16 }}>
                <label style={{ fontSize: 13, fontWeight: 700 }}>Minimum priority score (75–95)</label>
                <input type="number" min={75} max={95} value={minScore} onChange={(e) => setMinScore(Number(e.target.value))} style={{ ...field, width: 100, marginBottom: 0 }} />
                <button disabled={busy || minScore < 75 || minScore > 95} onClick={saveSettings} style={primary}>Save auto-publish settings</button>
              </div>
            </section>
            {message && <p role="status" style={{ color: "#34445f" }}>{message}</p>}
            {items.length === 0 ? <section style={panel}><h2 style={{ marginTop: 0 }}>No pending proposals</h2><p style={{ color: "#53627a", marginBottom: 0 }}>New recommendations will appear here after the daily SEO audit identifies relevant opportunities.</p></section> : items.map((item) => (
              <article key={item.id} style={panel}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}><strong>{item.proposal_type.replaceAll("_", " ")}</strong><span style={{ color: "#53627a", fontSize: 13 }}>Priority {item.priority_score}/100 · #{item.id}</span></div>
                <p style={{ overflowWrap: "anywhere" }}><b>Page:</b> <a href={item.page_url} target="_blank" rel="noreferrer">{item.page_url}</a></p>
                {item.target_url && <p style={{ overflowWrap: "anywhere" }}><b>Suggested target:</b> <a href={item.target_url} target="_blank" rel="noreferrer">{item.target_url}</a></p>}
                {item.proposed_value && <p><b>Suggested value:</b> {item.proposed_value}</p>}
                <p style={{ color: "#53627a", lineHeight: 1.55 }}>{item.reason}</p>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}><button disabled={busy} onClick={() => review(item.id, "approved")} style={primary}>Approve &amp; publish</button><button disabled={busy} onClick={() => review(item.id, "rejected")} style={secondary}>Reject</button></div>
              </article>
            ))}
          </>
        )}
        <p style={{ color: "#778399", fontSize: 12, marginTop: 28 }}>Private admin area · Utilora SEO automation</p>
      </div>
    </main>
  );
}

const panel: React.CSSProperties = { background: "#fff", border: "1px solid #e1e7f0", borderRadius: 16, padding: 22, marginBottom: 16, boxShadow: "0 4px 18px rgba(22,34,55,.04)" };
const label: React.CSSProperties = { display: "block", fontSize: 13, fontWeight: 700, marginBottom: 8 };
const field: React.CSSProperties = { display: "block", width: "100%", boxSizing: "border-box", border: "1px solid #ccd5e2", borderRadius: 9, padding: 12, marginBottom: 14, fontSize: 16 };
const primary: React.CSSProperties = { background: "#2458d3", color: "#fff", border: 0, borderRadius: 9, padding: "11px 16px", fontWeight: 700, cursor: "pointer", marginRight: 8 };
const secondary: React.CSSProperties = { background: "#eef2f8", color: "#25334b", border: "1px solid #d9e0eb", borderRadius: 9, padding: "10px 14px", fontWeight: 700, cursor: "pointer" };
