import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const SITE_URL = "https://utilora-99y8.vercel.app/";
const SITEMAP_URL = "https://utilora-99y8.vercel.app/sitemap.xml";
const MAX_PAGE_AUDITS = 110;
const MAX_URL_INSPECTIONS = 10;

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://utilora-99y8.vercel.app",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function dateOnly(d: Date) {
  return d.toISOString().slice(0, 10);
}

function shiftDate(d: Date, days: number) {
  const copy = new Date(d);
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
}

function extractTag(html: string, pattern: RegExp) {
  const match = html.match(pattern);
  return match?.[1]?.replace(/&amp;/g, "&").trim() ?? null;
}

function addFinding(findings: Array<Record<string, unknown>>, url: string, category: string, severity: string, issue: string, recommendation: string) {
  findings.push({ url, category, severity, issue, recommendation, last_seen: new Date().toISOString() });
}

async function googleAccessToken() {
  const clientId = Deno.env.get("GOOGLE_CLIENT_ID");
  const clientSecret = Deno.env.get("GOOGLE_CLIENT_SECRET");
  const refreshToken = Deno.env.get("GOOGLE_REFRESH_TOKEN");
  if (!clientId || !clientSecret || !refreshToken) return null;

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  const payload = await response.json();
  if (!response.ok || !payload.access_token) {
    throw new Error("Google OAuth refresh failed: " + (payload.error ?? response.status));
  }
  return payload.access_token as string;
}

async function fetchGoogle(accessToken: string, url: string, init: RequestInit = {}) {
  const response = await fetch(url, {
    ...init,
    headers: { Authorization: "Bearer " + accessToken, "Content-Type": "application/json", ...(init.headers ?? {}) },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error("Google API " + response.status + ": " + JSON.stringify(body).slice(0, 500));
  return body;
}

async function getSitemapUrls() {
  const response = await fetch(SITEMAP_URL, { headers: { "User-Agent": "UtiloraSEOAudit/1.0" } });
  if (!response.ok) throw new Error("Sitemap returned HTTP " + response.status);
  const xml = await response.text();
  const urls = [...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)].map((m) => m[1].trim()).filter((u) => u.startsWith(SITE_URL));
  return { urls: [...new Set(urls)], xmlBytes: new TextEncoder().encode(xml).length };
}

async function auditPublicPages(supabase: ReturnType<typeof createClient>, urls: string[]) {
  const findings: Array<Record<string, unknown>> = [];
  const results: Array<Record<string, unknown>> = [];
  const internalLinks: Array<{ source: string; target: string; anchor: string }> = [];
  const robotsResponse = await fetch(new URL("/robots.txt", SITE_URL));
  const robotsText = robotsResponse.ok ? await robotsResponse.text() : "";
  const blocksAll = /User-agent:\s*\*\s*[\s\S]*?Disallow:\s*\/(?:\s|$)/i.test(robotsText);
  if (!robotsResponse.ok) addFinding(findings, SITE_URL, "crawlability", "critical", "robots.txt unavailable", "Restore the robots.txt route and ensure it advertises the canonical sitemap.");
  else if (blocksAll) addFinding(findings, SITE_URL, "crawlability", "critical", "robots.txt appears to block the whole site", "Remove the site-wide Disallow rule for public pages.");

  const auditUrls = urls.slice(0, MAX_PAGE_AUDITS);
  for (let batchStart = 0; batchStart < auditUrls.length; batchStart += 8) {
    const batch = auditUrls.slice(batchStart, batchStart + 8);
    await Promise.all(batch.map(async (url) => {
    const started = Date.now();
    try {
      const response = await fetch(url, { redirect: "follow", headers: { "User-Agent": "UtiloraSEOAudit/1.0" }, signal: AbortSignal.timeout(8000) });
      const html = await response.text();
      const title = extractTag(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
      const description = extractTag(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["'][^>]*>/i)
        ?? extractTag(html, /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["'][^>]*>/i);
      const canonical = extractTag(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["'][^>]*>/i)
        ?? extractTag(html, /<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["'][^>]*>/i);
      const h1Count = [...html.matchAll(/<h1\b/gi)].length;
      const noindex = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html)
        || /<meta[^>]+content=["'][^"']*noindex[^"']*["'][^>]+name=["']robots/i.test(html)
        || /x-robots-tag:\s*noindex/i.test(response.headers.get("x-robots-tag") ?? "");
      const images = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
      const missingAlt = images.filter((tag) => !/\balt\s*=/i.test(tag)).length;
      for (const match of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
        try {
          const target = new URL(match[1], url);
          if (target.origin === new URL(SITE_URL).origin) {
            target.hash = "";
            const normalizedTarget = target.href.replace(/\/$/, "");
            if (normalizedTarget !== url.replace(/\/$/, "") && urls.some((item) => item.replace(/\/$/, "") === normalizedTarget)) {
              const anchorText = match[2].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
              internalLinks.push({ source: url, target: normalizedTarget, anchor: anchorText });
            }
          }
        } catch { /* Ignore malformed links. */ }
      }

      if (!response.ok) addFinding(findings, url, "http", "critical", "Page returned HTTP " + response.status, "Fix the route or server response so the canonical page returns HTTP 200.");
      if (!title) addFinding(findings, url, "metadata", "warning", "Missing title tag", "Add a unique, descriptive title that matches the page's actual tool and search intent.");
      if (!description) addFinding(findings, url, "metadata", "warning", "Missing meta description", "Add a useful, unique summary of the page and its main task.");
      if (!canonical) addFinding(findings, url, "canonical", "warning", "Missing canonical link", "Add a self-referencing canonical URL for the preferred page.");
      else if (new URL(canonical, url).href.replace(/\/$/, "") !== url.replace(/\/$/, "")) addFinding(findings, url, "canonical", "warning", "Canonical points to a different URL", "Verify that the canonical target is intentional and returns HTTP 200.");
      if (noindex) addFinding(findings, url, "indexability", "critical", "Page contains a noindex directive", "Remove noindex only if this page is intended to appear in Google Search.");
      if (h1Count !== 1) addFinding(findings, url, "content", "info", "Page has " + h1Count + " H1 elements", "Use one clear primary H1 that describes the page's purpose.");
      if (missingAlt > 0) addFinding(findings, url, "accessibility", "info", missingAlt + " images missing alt attributes", "Add concise alt text to informative images; use empty alt text for decorative images.");

      results.push({ url, status: response.status, final_url: response.url, title, description, canonical, h1_count: h1Count, missing_alt: missingAlt, noindex, duration_ms: Date.now() - started });
    } catch (error) {
      addFinding(findings, url, "fetch", "critical", "Page fetch failed", "Check the route, deployment logs, and response headers; then retry the audit.");
      results.push({ url, error: String(error), duration_ms: Date.now() - started });
    }
    }));
  }

  if (findings.length) {
    const { error } = await supabase.from("utilora_seo_audit_findings").upsert(findings, {
      onConflict: "url,category,issue",
      ignoreDuplicates: false,
    });
    if (error) throw new Error("Could not save SEO findings: " + error.message);
  }
  const inboundCounts = new Map<string, number>();
  const existingEdges = new Set(internalLinks.map((edge) => edge.source.replace(/\/$/, "") + "->" + edge.target));
  for (const edge of internalLinks) inboundCounts.set(edge.target, (inboundCounts.get(edge.target) ?? 0) + 1);
  const stopWords = new Set(["the","and","for","with","online","tool","tools","free","app","use","your","best","free","calculator"]);
  const tokens = (value: string) => new Set(value.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 2 && !stopWords.has(word)));
  const titleByUrl = new Map(results.map((item: any) => [String(item.url), String(item.title ?? "")]));
  const auditedUrls = results.filter((item: any) => Number(item.status) === 200 && !item.noindex && new URL(String(item.url)).pathname.startsWith("/tools/")).map((item: any) => String(item.url));
  const linkProposals: Array<Record<string, unknown>> = [];
  for (const targetUrl of auditedUrls) {
    if ((inboundCounts.get(targetUrl.replace(/\/$/, "")) ?? 0) > 0) continue;
    const targetTitle = titleByUrl.get(targetUrl) ?? "";
    const targetTokens = tokens(targetTitle);
    if (targetTokens.size < 2) continue;
    for (const sourceUrl of auditedUrls) {
      if (sourceUrl === targetUrl || existingEdges.has(sourceUrl.replace(/\/$/, "") + "->" + targetUrl.replace(/\/$/, ""))) continue;
      const sourceTokens = tokens(titleByUrl.get(sourceUrl) ?? "");
      const overlap = [...targetTokens].filter((word) => sourceTokens.has(word));
      if (overlap.length >= 2) linkProposals.push({
        proposal_type: "internal_link",
        page_url: sourceUrl,
        target_url: targetUrl.replace(/\/$/, ""),
        proposed_value: targetTitle.slice(0, 80),
        reason: "Low-risk contextual recommendation: source and destination page titles share specific topic terms (" + overlap.join(", ") + ").",
        priority_score: Math.min(95, 70 + overlap.length * 5),
        status: "pending",
      });
    }
  }
  if (linkProposals.length) {
    const { error } = await supabase.from("utilora_seo_change_proposals").upsert(linkProposals.slice(0, 300), {
      onConflict: "proposal_type,page_url,target_url",
      ignoreDuplicates: true,
    });
    if (error) throw new Error("Could not save internal link proposals: " + error.message);
  }
  return { findings: findings.length, pagesAudited: results.length, internalLinksFound: internalLinks.length, internalLinkProposals: Math.min(linkProposals.length, 300), results };
}

async function autoPublishInternalLinks(supabase: ReturnType<typeof createClient>, sitemapUrls: string[]) {
  const settingsResult = await supabase.from("utilora_seo_auto_publish_settings")
    .select("enabled,min_priority_score").eq("id", 1).single();
  if (settingsResult.error) throw new Error("Could not read auto-publish settings: " + settingsResult.error.message);
  const settings = settingsResult.data;
  if (!settings.enabled) return { enabled: false, published: 0, reason: "Auto-publish is disabled" };

  const { data: proposals, error } = await supabase.from("utilora_seo_change_proposals")
    .select("id,page_url,target_url,proposed_value,priority_score")
    .eq("proposal_type", "internal_link").eq("status", "pending")
    .gte("priority_score", settings.min_priority_score)
    .order("priority_score", { ascending: false }).limit(50);
  if (error) throw new Error("Could not load auto-publish candidates: " + error.message);

  const liveUrls = new Set(sitemapUrls.map((url) => url.replace(/\/$/, "")));
  let published = 0;
  for (const proposal of proposals ?? []) {
    try {
      const source = new URL(proposal.page_url);
      const target = new URL(proposal.target_url);
      const sourceUrl = source.origin + source.pathname.replace(/\/$/, "");
      const targetUrl = target.origin + target.pathname.replace(/\/$/, "");
      const anchor = String(proposal.proposed_value ?? "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, 80);
      if (source.origin !== new URL(SITE_URL).origin || target.origin !== new URL(SITE_URL).origin ||
          !source.pathname.startsWith("/tools/") || !target.pathname.startsWith("/tools/") ||
          source.pathname === target.pathname || !liveUrls.has(sourceUrl) || !liveUrls.has(targetUrl) || anchor.length < 3) {
        await supabase.from("utilora_seo_publish_logs").insert({ proposal_id: proposal.id, action: "skipped", details: { reason: "URL, sitemap or anchor validation failed" } });
        continue;
      }
      const { error: insertError } = await supabase.from("utilora_seo_published_internal_links").upsert({
        proposal_id: proposal.id,
        source_path: source.pathname.replace(/\/$/, ""),
        target_path: target.pathname.replace(/\/$/, ""),
        anchor_text: anchor,
      }, { onConflict: "source_path,target_path", ignoreDuplicates: true });
      if (insertError) throw insertError;
      const { error: updateError } = await supabase.from("utilora_seo_change_proposals").update({
        status: "applied", reviewed_at: new Date().toISOString(), reviewed_by: "auto-publisher",
      }).eq("id", proposal.id).eq("status", "pending");
      if (updateError) throw updateError;
      await supabase.from("utilora_seo_publish_logs").insert({
        proposal_id: proposal.id, action: "auto_published",
        details: { source_path: source.pathname, target_path: target.pathname, anchor_text: anchor, priority_score: proposal.priority_score },
      });
      published++;
    } catch (error) {
      await supabase.from("utilora_seo_publish_logs").insert({ proposal_id: proposal.id, action: "failed", details: { error: String(error) } });
    }
  }
  return { enabled: true, minPriorityScore: settings.min_priority_score, candidates: (proposals ?? []).length, published };
}

async function autoPublishSeoMetadata(supabase: ReturnType<typeof createClient>, sitemapUrls: string[]) {
  const settingsResult = await supabase.from("utilora_seo_auto_publish_settings")
    .select("enabled,min_priority_score").eq("id", 1).single();
  if (settingsResult.error) throw new Error("Could not read metadata auto-publish settings: " + settingsResult.error.message);
  const settings = settingsResult.data;
  if (!settings.enabled) return { enabled: false, candidates: 0, published: 0, reason: "Auto-publish is disabled" };
  const { data: proposals, error } = await supabase.from("utilora_seo_change_proposals")
    .select("id,page_url,proposed_value,priority_score")
    .eq("proposal_type", "seo_metadata").eq("status", "pending")
    .gte("priority_score", settings.min_priority_score)
    .order("priority_score", { ascending: false }).limit(20);
  if (error) throw new Error("Could not load metadata proposals: " + error.message);
  const liveUrls = new Set(sitemapUrls.map((url) => url.replace(/\/$/, "")));
  let published = 0;
  for (const proposal of proposals ?? []) {
    try {
      const page = new URL(proposal.page_url);
      const path = page.pathname.replace(/\/$/, "");
      const canonicalUrl = new URL(path, SITE_URL).href;
      if (page.origin !== new URL(SITE_URL).origin || !/^\/tools\/[a-z0-9-]+$/.test(path) ||
          page.search || page.hash || !liveUrls.has(canonicalUrl)) {
        throw new Error("Page URL is outside the live tool sitemap");
      }
      let values: any;
      try { values = JSON.parse(String(proposal.proposed_value ?? "")); }
      catch { throw new Error("Metadata proposal must be valid JSON"); }
      const title = String(values.title ?? "").trim();
      const description = String(values.description ?? "").trim();
      if (title.length < 10 || title.length > 70 || description.length < 50 || description.length > 160 ||
          /[<>]/.test(title + description)) throw new Error("Title or description failed length/content validation");
      const response = await fetch(canonicalUrl, { redirect: "follow", headers: { "User-Agent": "UtiloraSEOAudit/1.0" }, signal: AbortSignal.timeout(8000) });
      if (!response.ok || new URL(response.url).origin !== new URL(SITE_URL).origin) throw new Error("Live page did not return a same-origin HTTP 200 response");
      const html = await response.text();
      const canonical = extractTag(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["'][^>]*>/i)
        ?? extractTag(html, /<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["'][^>]*>/i);
      const noindex = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html) ||
        /<meta[^>]+content=["'][^"']*noindex[^"']*["'][^>]+name=["']robots/i.test(html) ||
        /x-robots-tag:\s*noindex/i.test(response.headers.get("x-robots-tag") ?? "");
      if (!canonical || new URL(canonical, canonicalUrl).href.replace(/\/$/, "") !== canonicalUrl.replace(/\/$/, "") || noindex) {
        throw new Error("Page canonical or indexability validation failed");
      }
      const { data: existingOverrides, error: duplicateError } = await supabase.from("utilora_seo_metadata_overrides")
        .select("page_path,title,description").neq("page_path", path);
      if (duplicateError) throw duplicateError;
      const normalizedTitle = title.toLocaleLowerCase();
      const normalizedDescription = description.toLocaleLowerCase();
      const duplicate = (existingOverrides ?? []).some((item: any) =>
        String(item.title).trim().toLocaleLowerCase() === normalizedTitle ||
        String(item.description).trim().toLocaleLowerCase() === normalizedDescription
      );
      if (duplicate) throw new Error("Title or description duplicates another published override");
      const { error: writeError } = await supabase.from("utilora_seo_metadata_overrides").upsert({
        page_path: path, title, description, proposal_id: proposal.id,
        published_at: new Date().toISOString(), published_by: "seo-auto-publisher",
      }, { onConflict: "page_path" });
      if (writeError) throw writeError;
      const { error: updateError } = await supabase.from("utilora_seo_change_proposals").update({
        status: "applied", reviewed_at: new Date().toISOString(), reviewed_by: "seo-auto-publisher",
      }).eq("id", proposal.id).eq("status", "pending");
      if (updateError) throw updateError;
      await supabase.from("utilora_seo_publish_logs").insert({
        proposal_id: proposal.id, action: "auto_published",
        details: { type: "seo_metadata", page_path: path, title_length: title.length, description_length: description.length, priority_score: proposal.priority_score },
      });
      published++;
    } catch (error) {
      await supabase.from("utilora_seo_publish_logs").insert({
        proposal_id: proposal.id, action: "failed", details: { type: "seo_metadata", error: String(error) },
      });
    }
  }
  return { enabled: true, minPriorityScore: settings.min_priority_score, candidates: (proposals ?? []).length, published };
}

async function syncSearchConsole(supabase: ReturnType<typeof createClient>, token: string, urls: string[]) {
  const encodedSite = encodeURIComponent(SITE_URL);
  const end = shiftDate(new Date(), -3);
  const start = shiftDate(end, -27);
  const analytics = await fetchGoogle(token, "https://searchconsole.googleapis.com/webmasters/v3/sites/" + encodedSite + "/searchAnalytics/query", {
    method: "POST",
    body: JSON.stringify({
      startDate: dateOnly(start),
      endDate: dateOnly(end),
      dimensions: ["date", "page", "query", "country", "device"],
      rowLimit: 25000,
      dataState: "final",
    }),
  });
  const rows = (analytics.rows ?? []).map((row: any) => ({
    date: row.keys?.[0],
    page: row.keys?.[1] ?? null,
    query: row.keys?.[2] ?? null,
    country: row.keys?.[3] ?? null,
    device: row.keys?.[4] ?? null,
    search_type: "web",
    clicks: row.clicks ?? 0,
    impressions: row.impressions ?? 0,
    ctr: row.ctr ?? null,
    position: row.position ?? null,
    fetched_at: new Date().toISOString(),
  })).filter((row: any) => row.date);

  if (rows.length) {
    const { error } = await supabase.from("utilora_seo_search_analytics_daily").upsert(rows, {
      onConflict: "date,page,query,country,device,search_type",
    });
    if (error) throw new Error("Could not save Search Console analytics: " + error.message);
  }


  // Create page-level metadata proposals from real Search Console query evidence.
  const grouped = new Map<string, { impressions: number; clicks: number; weightedPosition: number; query: string; page: string }>();
  for (const row of rows as any[]) {
    if (!row.page || !row.query || !String(row.page).startsWith(SITE_URL) || !String(row.page).includes("/tools/")) continue;
    const query = String(row.query).replace(/\s+/g, " ").trim();
    const words = query.split(" ").filter(Boolean);
    if (words.length < 2 || words.length > 6 || query.length < 5 || query.length > 65 || !/^[a-z0-9][a-z0-9 &+._-]*$/i.test(query)) continue;
    const key = String(row.page) + "||" + query.toLowerCase();
    const item = grouped.get(key) ?? { impressions: 0, clicks: 0, weightedPosition: 0, query, page: String(row.page) };
    const impressions = Number(row.impressions ?? 0);
    item.impressions += impressions;
    item.clicks += Number(row.clicks ?? 0);
    item.weightedPosition += Number(row.position ?? 0) * impressions;
    grouped.set(key, item);
  }
  let metadataProposalsCreated = 0;
  for (const item of grouped.values()) {
    if (item.impressions < 25) continue;
    const avgPosition = item.impressions ? item.weightedPosition / item.impressions : 100;
    if (avgPosition < 2 || avgPosition > 25) continue;
    const pageUrl = new URL(item.page);
    const path = pageUrl.pathname.endsWith("/") ? pageUrl.pathname.slice(0, -1) : pageUrl.pathname;
    if (!path.startsWith("/tools/") || !/^\/tools\/[a-z0-9-]+$/.test(path)) continue;
    try {
      const pageResponse = await fetch(item.page, { redirect: "follow", headers: { "User-Agent": "UtiloraSEOAudit/1.0" }, signal: AbortSignal.timeout(8000) });
      if (!pageResponse.ok || new URL(pageResponse.url).origin !== new URL(SITE_URL).origin) continue;
      const html = await pageResponse.text();
      const currentTitle = extractTag(html, /<title[^>]*>([\s\S]*?)<\/title>/i) ?? "";
      const currentDescription = extractTag(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["'][^>]*>/i)
        ?? extractTag(html, /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["'][^>]*>/i) ?? "";
      const topicText = (currentTitle + " " + path).toLowerCase();
      const meaningful = item.query.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !["the","and","for","with","online","free","tool","tools"].includes(w));
      if (!meaningful.length || !meaningful.some((word) => topicText.includes(word))) continue;
      if (!currentDescription || item.query.toLowerCase().split(" ").every((word) => currentTitle.toLowerCase().includes(word))) continue;
      const title = item.query.charAt(0).toUpperCase() + item.query.slice(1) + " | Utilora";
      const description = ("Use this free " + item.query + " to " + currentDescription.charAt(0).toLowerCase() + currentDescription.slice(1))
        .replace(/\s+/g, " ").trim().slice(0, 160);
      if (title.length < 10 || title.length > 70 || description.length < 50 || /[<>]/.test(title + description)) continue;
      const priority = item.impressions >= 100 && avgPosition >= 3 && avgPosition <= 15 && (item.clicks / item.impressions) < 0.03
        ? 90 : Math.min(89, 65 + Math.floor(Math.min(item.impressions, 100) / 5));
      const proposal = {
        proposal_type: "seo_metadata",
        page_url: item.page,
        target_url: item.page,
        proposed_value: JSON.stringify({ title, description }),
        reason: "Search Console query evidence: " + item.impressions + " impressions, " + item.clicks + " clicks, average position " + avgPosition.toFixed(1) + ". Query shares topic terms with the live page; review wording before publication.",
        priority_score: priority,
        status: "pending",
      };
      const { error: proposalError } = await supabase.from("utilora_seo_change_proposals").upsert(proposal, {
        onConflict: "proposal_type,page_url,target_url",
        ignoreDuplicates: true,
      });
      if (proposalError) throw proposalError;
      metadataProposalsCreated++;
    } catch (error) {
      console.error("Metadata proposal skipped for " + item.page + ": " + String(error));
    }
  }

  const sitemapData = await fetchGoogle(token, "https://searchconsole.googleapis.com/webmasters/v3/sites/" + encodedSite + "/sitemaps");
  const sitemaps = (sitemapData.sitemap ?? []).map((item: any) => ({
    sitemap_url: item.path,
    submitted: item.contents?.reduce((sum: number, c: any) => sum + Number(c.submitted ?? 0), 0) ?? null,
    warnings: Number(item.warnings ?? 0),
    errors: Number(item.errors ?? 0),
    last_submitted: item.lastSubmitted ?? null,
    last_downloaded: item.lastDownloaded ?? null,
    raw_result: item,
  }));
  if (sitemaps.length) {
    const { error } = await supabase.from("utilora_seo_sitemap_snapshots").insert(sitemaps);
    if (error) throw new Error("Could not save sitemap status: " + error.message);
  }

  const recentCutoff = new Date(Date.now() - 7 * 86400000).toISOString();
  const recent = await supabase.from("utilora_seo_url_inspections").select("url").gte("inspected_at", recentCutoff);
  if (recent.error) throw new Error("Could not read recent URL inspections: " + recent.error.message);
  const recentlyInspected = new Set((recent.data ?? []).map((r: any) => r.url));
  const toInspect = urls.filter((url) => !recentlyInspected.has(url)).slice(0, MAX_URL_INSPECTIONS);
  let inspected = 0;

  for (const url of toInspect) {
    const inspection = await fetchGoogle(token, "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", {
      method: "POST",
      body: JSON.stringify({ inspectionUrl: url, siteUrl: SITE_URL, languageCode: "en-US" }),
    });
    const result = inspection.inspectionResult ?? {};
    const index = result.indexStatusResult ?? {};
    const record = {
      url,
      verdict: index.verdict ?? null,
      coverage_state: index.coverageState ?? null,
      robots_txt_state: index.robotsTxtState ?? null,
      indexing_state: index.indexingState ?? null,
      page_fetch_state: index.pageFetchState ?? null,
      google_canonical: index.googleCanonical ?? null,
      user_canonical: index.userCanonical ?? null,
      last_crawl_time: index.lastCrawlTime ?? null,
      referring_urls: index.referringUrls ?? [],
      raw_result: inspection,
    };
    const { error } = await supabase.from("utilora_seo_url_inspections").insert(record);
    if (error) throw new Error("Could not save URL inspection: " + error.message);
    inspected++;
  }
  return { analyticsRows: rows.length, metadataProposalsCreated, sitemapCount: sitemaps.length, urlsInspected: inspected, analyticsWindow: [dateOnly(start), dateOnly(end)] };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "POST required" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return json({ error: "Supabase runtime configuration is missing" }, 500);

  const auth = req.headers.get("Authorization") ?? "";
  const bearerToken = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  const jwtPayload = bearerToken.split(".")[1] ?? "";
  let jwtRole: string | null = null;
  try {
    const normalizedPayload = jwtPayload.replace(/-/g, "+").replace(/_/g, "/");
    const paddedPayload = normalizedPayload.padEnd(Math.ceil(normalizedPayload.length / 4) * 4, "=");
    jwtRole = JSON.parse(atob(paddedPayload)).role ?? null;
  } catch {
    jwtRole = null;
  }
  // The Supabase gateway verifies the JWT signature because verify_jwt remains enabled.
  // Here we additionally restrict execution to service_role tokens.
  if (jwtRole !== "service_role") return json({ error: "Service-role authorization required" }, 401);

  const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
  const run = await supabase.from("utilora_seo_automation_runs").insert({ job_name: "daily-seo-sync", status: "running" }).select("id").single();
  if (run.error) return json({ error: "Could not start automation run: " + run.error.message }, 500);

  try {
    const sitemap = await getSitemapUrls();
    const publicAudit = await auditPublicPages(supabase, sitemap.urls);
    const token = await googleAccessToken();
    let gsc: Record<string, unknown> = {};
    let status: "success" | "partial" = "success";

    if (token) {
      gsc = await syncSearchConsole(supabase, token, sitemap.urls);
    } else {
      status = "partial";
      gsc = { skipped: true, reason: "Google OAuth secrets are not configured yet" };
    }

    const opportunitiesResult = await supabase
      .from("utilora_seo_growth_opportunities")
      .select("page,query,country,device,clicks_28d,impressions_28d,ctr_28d_pct,avg_position_28d,opportunity_type,priority_score,recommended_action")
      .order("priority_score", { ascending: false })
      .order("impressions_28d", { ascending: false })
      .limit(100);
    if (opportunitiesResult.error) throw new Error("Could not load SEO growth opportunities: " + opportunitiesResult.error.message);
    const opportunities = opportunitiesResult.data ?? [];
    const opportunityCounts = opportunities.reduce((acc: Record<string, number>, item: any) => {
      acc[item.opportunity_type] = (acc[item.opportunity_type] ?? 0) + 1;
      return acc;
    }, {});
    const keywordResult = await supabase
      .from("utilora_seo_keyword_hunter")
      .select("query,pages_seen,clicks_28d,impressions_28d,ctr_28d_pct,avg_position_28d,opportunity_type,priority_score,recommended_action")
      .order("priority_score", { ascending: false })
      .order("impressions_28d", { ascending: false })
      .limit(100);
    if (keywordResult.error) throw new Error("Could not load keyword opportunities: " + keywordResult.error.message);
    const pageOptimizerResult = await supabase
      .from("utilora_seo_page_optimizer")
      .select("page,queries_seen,clicks_28d,impressions_28d,ctr_28d_pct,avg_position_28d,opportunity_type,priority_score,recommended_action")
      .order("priority_score", { ascending: false })
      .order("impressions_28d", { ascending: false })
      .limit(100);
    if (pageOptimizerResult.error) throw new Error("Could not load page optimization opportunities: " + pageOptimizerResult.error.message);
    const keywordOpportunities = keywordResult.data ?? [];
    const pageOpportunities = pageOptimizerResult.data ?? [];
    const autoPublishing = await autoPublishInternalLinks(supabase, sitemap.urls);
    const metadataAutoPublishing = await autoPublishSeoMetadata(supabase, sitemap.urls);
    const summary = {
      sitemapUrl: SITEMAP_URL,
      sitemapUrlsFound: sitemap.urls.length,
      sitemapBytes: sitemap.xmlBytes,
      publicAudit,
      autoPublishing,
      metadataAutoPublishing,
      searchConsole: gsc,
      keywordHunter: {
        windowDays: 28,
        keywordsFound: keywordOpportunities.length,
        actionable: keywordOpportunities.filter((item: any) => item.opportunity_type !== "collect_more_data").length,
        topKeywords: keywordOpportunities.slice(0, 20),
        note: "Search queries are grouped across pages. Low-volume terms are held for more data; no keyword stuffing or automatic page creation."
      },
      rankingOptimizer: {
        windowDays: 28,
        pagesReviewed: pageOpportunities.length,
        actionable: pageOpportunities.filter((item: any) => item.opportunity_type !== "collect_more_data").length,
        topPages: pageOpportunities.slice(0, 20),
        note: "Only pending seo_metadata proposals above the configured threshold can publish automatically after strict URL, sitemap, HTTP, canonical, indexability, uniqueness and length checks. Content and canonical settings are never changed."
      },
      growthEngine: {
        windowDays: 28,
        opportunitiesFound: opportunities.length,
        opportunityCounts,
        topOpportunities: opportunities.slice(0, 20),
        note: opportunities.length === 0
          ? "No actionable opportunities in the current Search Console sample; collect more query impressions."
          : "Prioritized opportunities generated from Search Console clicks, impressions, CTR and average position. Recommendations require review before page edits."
      }
    };
    const { error } = await supabase.from("utilora_seo_automation_runs").update({
      status,
      finished_at: new Date().toISOString(),
      records_processed: Number((gsc as any).analyticsRows ?? 0) + publicAudit.pagesAudited,
      summary,
    }).eq("id", run.data.id);
    if (error) throw new Error("Could not finish automation run: " + error.message);

    return json({ ok: true, status, summary });
  } catch (error) {
    await supabase.from("utilora_seo_automation_runs").update({
      status: "failed",
      finished_at: new Date().toISOString(),
      error_message: String(error),
    }).eq("id", run.data.id);
    return json({ ok: false, error: String(error) }, 500);
  }
});
