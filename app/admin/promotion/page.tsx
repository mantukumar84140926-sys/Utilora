"use client";

import { useEffect, useMemo, useState } from "react";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const ADMIN_EMAIL = "mantukumar84140926@gmail.com";
const SITE = "https://utilora-99y8.vercel.app";

type Platform = "x" | "reddit" | "quora";
type PromoPost = {
  id: number;
  platform: Platform;
  title: string | null;
  content: string;
  destination_url: string;
  status: "draft" | "approved" | "scheduled" | "published" | "failed";
  scheduled_at: string | null;
  published_at: string | null;
  external_post_url: string | null;
  click_count: number;
  created_at: string;
};

const platformNames: Record<Platform, string> = { x: "X", reddit: "Reddit", quora: "Quora" };

function makeDraft(platform: Platform) {
  if (platform === "x") return {
    title: "A useful free tool from Utilora",
    content: "Need a quick way to pick one option from a list? Utilora's free Random List Picker helps you choose fairly in seconds. Paste names, tasks or ideas and let it pick one. Try it: " + SITE + "/tools/random-list-picker\n\n#FreeTools #Productivity"
  };
  if (platform === "reddit") return {
    title: "A small free tool for choosing randomly from a list",
    content: "I built/maintain a free browser-based random list picker that may help when a group needs to choose a task, name or option fairly. You paste one item per line and it selects one. It is available here: " + SITE + "/tools/random-list-picker\n\nIf sharing tools is allowed in this community, I'd appreciate feedback on what would make it more useful. Please remove this if it doesn't fit the subreddit rules."
  };
  return {
    title: "How to choose one item fairly from a long list",
    content: "When you need to choose one item from a list of names, tasks or ideas, a random picker can save time and reduce bias. Put each option on its own line, run the selection, and keep the process transparent so everyone understands how the choice was made.\n\nUtilora has a free browser-based random list picker for this: " + SITE + "/tools/random-list-picker\n\nUse it when a quick, simple random choice is all you need."
  };
}

export default function PromotionCenterPage() {
  const [token, setToken] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [posts, setPosts] = useState<PromoPost[]>([]);
  const [platform, setPlatform] = useState<Platform>("x");
  const [title, setTitle] = useState(makeDraft("x").title);
  const [content, setContent] = useState(makeDraft("x").content);
  const [destination, setDestination] = useState(SITE + "/tools/random-list-picker");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const headers = (accessToken = token) => ({
    apikey: SUPABASE_KEY,
    Authorization: "Bearer " + accessToken,
    "Content-Type": "application/json",
  });

  async function loadPosts(accessToken = token) {
    const res = await fetch(SUPABASE_URL + "/rest/v1/utilora_promo_posts?select=*&order=created_at.desc&limit=100", {
      headers: headers(accessToken), cache: "no-store",
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Could not load promotion drafts.");
    setPosts(data as PromoPost[]);
  }

  useEffect(() => {
    const saved = localStorage.getItem("utilora_admin_access_token");
    if (!saved) return;
    void (async () => {
      try {
        const check = await fetch(SUPABASE_URL + "/auth/v1/user", { headers: headers(saved), cache: "no-store" });
        const user = await check.json();
        if (!check.ok || (user.email || "").toLowerCase() !== ADMIN_EMAIL) return;
        setToken(saved);
        setAuthorized(true);
        await loadPosts(saved);
      } catch (error) {
        setStatus(error instanceof Error ? error.message : "Could not verify admin session.");
      }
    })();
  }, []);

  function choosePlatform(next: Platform) {
    setPlatform(next);
    const draft = makeDraft(next);
    setTitle(draft.title);
    setContent(draft.content);
    setEditingId(null);
  }

  function startNewDraft() {
    const draft = makeDraft(platform);
    setTitle(draft.title);
    setContent(draft.content);
    setDestination(SITE + "/tools/random-list-picker");
    setEditingId(null);
  }

  async function saveDraft() {
    setBusy(true); setStatus("");
    try {
      const body = {
        platform, title: title.trim() || null, content: content.trim(),
        destination_url: destination.trim(), status: "draft",
        created_by: null,
      };
      const url = editingId
        ? SUPABASE_URL + "/rest/v1/utilora_promo_posts?id=eq." + editingId
        : SUPABASE_URL + "/rest/v1/utilora_promo_posts";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { ...headers(), Prefer: "return=representation" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not save draft.");
      await loadPosts();
      setStatus(editingId ? "Draft updated." : "Draft saved. It has not been published.");
      setEditingId(null);
    } catch (error) { setStatus(error instanceof Error ? error.message : "Save failed."); }
    finally { setBusy(false); }
  }

  async function changeStatus(id: number, next: "approved" | "scheduled") {
    setBusy(true); setStatus("");
    try {
      const res = await fetch(SUPABASE_URL + "/rest/v1/utilora_promo_posts?id=eq." + id, {
        method: "PATCH",
        headers: { ...headers(), Prefer: "return=minimal" },
        body: JSON.stringify({ status: next, updated_at: new Date().toISOString() }),
      });
      if (!res.ok) { const data = await res.json(); throw new Error(data.message || "Could not update status."); }
      await loadPosts();
      setStatus(next === "approved" ? "Marked ready for manual publishing." : "Marked as scheduled. No platform post has been sent.");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Update failed."); }
    finally { setBusy(false); }
  }

  async function deleteDraft(id: number) {
    if (!window.confirm("Delete this promotion draft?")) return;
    setBusy(true);
    try {
      const res = await fetch(SUPABASE_URL + "/rest/v1/utilora_promo_posts?id=eq." + id, {
        method: "DELETE", headers: headers(),
      });
      if (!res.ok) throw new Error("Could not delete draft.");
      await loadPosts();
      setStatus("Draft deleted.");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Delete failed."); }
    finally { setBusy(false); }
  }

  const counts = useMemo(() => ({
    total: posts.length,
    drafts: posts.filter(p => p.status === "draft").length,
    ready: posts.filter(p => p.status === "approved" || p.status === "scheduled").length,
    published: posts.filter(p => p.status === "published").length,
    clicks: posts.reduce((sum, p) => sum + (p.click_count || 0), 0),
  }), [posts]);

  if (!authorized) return (
    <main style={shell}>
      <section style={panel}>
        <p style={eyebrow}>UTILORA · PROMOTION CENTER</p>
        <h1 style={heading}>Admin sign-in required</h1>
        <p style={muted}>Sign in through the existing Utilora admin page first. Your admin session will then work here too.</p>
        <a href="/admin" style={buttonLink}>Open admin sign in</a>
      </section>
    </main>
  );

  return (
    <main style={shell}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <header style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", alignItems: "center", marginBottom: 22 }}>
          <div><p style={eyebrow}>UTILORA · GROWTH WORKSPACE</p><h1 style={heading}>Promotion Center</h1><p style={muted}>Create platform-specific content and manage a safe publishing queue.</p></div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><a href="/admin/promotion/connections" style={buttonLink}>Connect X / Reddit</a><a href="/admin" style={buttonLink}>SEO Control Center</a></div>
        </header>
        <section style={grid}>
          {([["Drafts", counts.drafts], ["Ready queue", counts.ready], ["Published", counts.published], ["Tracked clicks", counts.clicks]] as const).map(([label, value]) =>
            <div key={label} style={stat}><span style={muted}>{label}</span><strong style={{ fontSize: 25 }}>{value}</strong></div>
          )}
        </section>
        <section style={panel}>
          <h2 style={subheading}>Create a platform draft</h2>
          <p style={muted}>Starter copy is generated locally from a real Utilora tool page. Review and adapt it to each community before sharing.</p>
          <label style={label}>Platform</label>
          <select value={platform} onChange={e => choosePlatform(e.target.value as Platform)} style={field}>
            <option value="x">X</option><option value="reddit">Reddit</option><option value="quora">Quora</option>
          </select>
          <label style={label}>Post title / topic</label>
          <input value={title} onChange={e => setTitle(e.target.value)} style={field} placeholder="Post title or topic" />
          <label style={label}>Post content</label>
          <textarea value={content} onChange={e => setContent(e.target.value)} rows={8} style={{ ...field, resize: "vertical" }} />
          <label style={label}>Destination URL</label>
          <input value={destination} onChange={e => setDestination(e.target.value)} style={field} />
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button disabled={busy || content.trim().length < 20 || !destination.startsWith("https://")} onClick={saveDraft} style={primary}>{busy ? "Saving…" : editingId ? "Update draft" : "Save draft"}</button>
            <button disabled={busy} onClick={startNewDraft} style={secondary}>Reset draft</button>
          </div>
          {status && <p role="status" style={{ color: "#29466e", marginBottom: 0 }}>{status}</p>}
        </section>
        <section style={panel}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div><h2 style={subheading}>Promotion queue</h2><p style={muted}>Drafts are private to the authorized admin account.</p></div>
            <button disabled={busy} onClick={() => loadPosts().catch(e => setStatus(e.message))} style={secondary}>Refresh</button>
          </div>
          {posts.length === 0 ? <p style={muted}>No promotion drafts yet. Create your first draft above.</p> : posts.map(post =>
            <article key={post.id} style={postCard}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                <strong>{platformNames[post.platform]} · {post.title || "Untitled post"}</strong>
                <span style={pill}>{post.status}</span>
              </div>
              <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.6, overflowWrap: "anywhere" }}>{post.content}</p>
              <a href={post.destination_url} target="_blank" rel="noreferrer" style={{ color: "#2458d3", overflowWrap: "anywhere" }}>{post.destination_url}</a>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
                <button disabled={busy} onClick={() => { setPlatform(post.platform); setTitle(post.title || ""); setContent(post.content); setDestination(post.destination_url); setEditingId(post.id); window.scrollTo({ top: 0, behavior: "smooth" }); }} style={secondary}>Edit</button>
                {post.status === "draft" && <button disabled={busy} onClick={() => changeStatus(post.id, "approved")} style={secondary}>Mark ready</button>}
                {post.status === "approved" && <button disabled={busy} onClick={() => changeStatus(post.id, "scheduled")} style={secondary}>Mark scheduled</button>}
                <button disabled={busy} onClick={() => deleteDraft(post.id)} style={danger}>Delete</button>
              </div>
            </article>
          )}
        </section>
        <p style={{ ...muted, fontSize: 12 }}>Publishing integrations are not connected yet. This workspace never claims a post was published unless a platform confirms it.</p>
      </div>
    </main>
  );
}

const shell: React.CSSProperties = { minHeight: "100vh", background: "#f5f7fb", color: "#172033", padding: "28px 16px", fontFamily: "Arial, sans-serif" };
const panel: React.CSSProperties = { background: "#fff", border: "1px solid #e1e7f0", borderRadius: 16, padding: 22, marginBottom: 16, boxShadow: "0 4px 18px rgba(22,34,55,.04)" };
const eyebrow: React.CSSProperties = { color: "#53627a", fontSize: 13, margin: "0 0 8px", fontWeight: 700, letterSpacing: ".04em" };
const heading: React.CSSProperties = { fontSize: 30, margin: "0 0 8px" };
const subheading: React.CSSProperties = { fontSize: 20, margin: "0 0 8px" };
const muted: React.CSSProperties = { color: "#53627a", lineHeight: 1.55 };
const label: React.CSSProperties = { display: "block", fontSize: 13, fontWeight: 700, margin: "14px 0 7px" };
const field: React.CSSProperties = { display: "block", width: "100%", boxSizing: "border-box", border: "1px solid #ccd5e2", borderRadius: 9, padding: 12, marginBottom: 8, fontSize: 15, background: "#fff", color: "#172033" };
const primary: React.CSSProperties = { background: "#2458d3", color: "#fff", border: 0, borderRadius: 9, padding: "11px 16px", fontWeight: 700, cursor: "pointer" };
const secondary: React.CSSProperties = { background: "#eef2f8", color: "#25334b", border: "1px solid #d9e0eb", borderRadius: 9, padding: "10px 14px", fontWeight: 700, cursor: "pointer" };
const danger: React.CSSProperties = { background: "#fff1f1", color: "#9d2424", border: "1px solid #f1cccc", borderRadius: 9, padding: "10px 14px", fontWeight: 700, cursor: "pointer" };
const buttonLink: React.CSSProperties = { display: "inline-block", background: "#eef2f8", color: "#25334b", border: "1px solid #d9e0eb", borderRadius: 9, padding: "10px 14px", fontWeight: 700, textDecoration: "none" };
const grid: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, marginBottom: 16 };
const stat: React.CSSProperties = { background: "#fff", border: "1px solid #e1e7f0", borderRadius: 14, padding: 16, display: "flex", flexDirection: "column", gap: 8 };
const postCard: React.CSSProperties = { border: "1px solid #e1e7f0", borderRadius: 12, padding: 16, marginTop: 12 };
const pill: React.CSSProperties = { background: "#eef2f8", color: "#34445f", borderRadius: 99, padding: "4px 10px", fontSize: 12, fontWeight: 700 };
