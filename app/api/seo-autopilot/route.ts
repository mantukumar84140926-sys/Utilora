import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SITE_URL = process.env.GSC_SITE_URL || "https://utilora-99y8.vercel.app/";

function authorized(request: NextRequest) {
  const header = request.headers.get("authorization") || "";
  const supplied = header.startsWith("Bearer ") ? header.slice(7) : request.headers.get("x-seo-secret") || "";
  const allowed = [process.env.CRON_SECRET, process.env.SEO_AUTOPILOT_SECRET].filter(Boolean);
  return allowed.some((secret) => secret === supplied);
}

function extractMeta(html: string, name: string) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = html.match(new RegExp(`<meta\\b[^>]*(?:name|property)=["']${escaped}["'][^>]*content=["']([^"']*)["'][^>]*>`, "i"))
    || html.match(new RegExp(`<meta\\b[^>]*content=["']([^"']*)["'][^>]*(?:name|property)=["']${escaped}["'][^>]*>`, "i"));
  return match?.[1]?.trim() || "";
}

async function refreshGoogleToken() {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN } = process.env;
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REFRESH_TOKEN) return null;
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      refresh_token: GOOGLE_REFRESH_TOKEN,
      grant_type: "refresh_token",
    }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Google OAuth refresh failed (${response.status})`);
  const data = await response.json() as { access_token?: string };
  if (!data.access_token) throw new Error("Google OAuth response did not include an access token");
  return data.access_token;
}

async function getSearchConsoleReport(token: string) {
  const end = new Date();
  end.setDate(end.getDate() - 2);
  const start = new Date(end);
  start.setDate(start.getDate() - 27);
  const date = (value: Date) => value.toISOString().slice(0, 10);
  const response = await fetch(
    `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(SITE_URL)}/searchAnalytics/query`,
    {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({
        startDate: date(start),
        endDate: date(end),
        dimensions: ["date"],
        rowLimit: 30,
      }),
      cache: "no-store",
    },
  );
  if (!response.ok) throw new Error(`Search Console report failed (${response.status})`);
  const data = await response.json() as { rows?: Array<{ clicks?: number; impressions?: number; ctr?: number; position?: number }> };
  const rows = data.rows || [];
  return {
    period: `${date(start)} to ${date(end)}`,
    clicks: rows.reduce((sum, row) => sum + (row.clicks || 0), 0),
    impressions: rows.reduce((sum, row) => sum + (row.impressions || 0), 0),
    averageCtr: rows.reduce((sum, row) => sum + (row.clicks || 0), 0) / Math.max(1, rows.reduce((sum, row) => sum + (row.impressions || 0), 0)),
    averagePosition: rows.reduce((sum, row) => sum + (row.position || 0) * (row.impressions || 0), 0) / Math.max(1, rows.reduce((sum, row) => sum + (row.impressions || 0), 0)),
  };
}

async function inspectUrl(token: string, url: string) {
  const response = await fetch("https://searchconsole.googleapis.com/v1/urlInspection/index:inspect", {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ inspectionUrl: url, siteUrl: SITE_URL, languageCode: "en-US" }),
    cache: "no-store",
  });
  if (!response.ok) return { url, error: `URL inspection unavailable (${response.status})` };
  const data = await response.json() as { inspectionResult?: { indexStatusResult?: { verdict?: string; coverageState?: string; robotsTxtState?: string; indexingState?: string } } };
  const result = data.inspectionResult?.indexStatusResult;
  return {
    url,
    verdict: result?.verdict || "UNKNOWN",
    coverageState: result?.coverageState || "Unknown",
    robotsTxtState: result?.robotsTxtState || "Unknown",
    indexingState: result?.indexingState || "Unknown",
  };
}

async function runAudit() {
  const issues: string[] = [];
  const base = new URL(SITE_URL);
  const [robotsResponse, sitemapResponse] = await Promise.all([
    fetch(new URL("/robots.txt", base), { cache: "no-store" }),
    fetch(new URL("/sitemap.xml", base), { cache: "no-store" }),
  ]);
  if (!robotsResponse.ok) issues.push(`robots.txt returned HTTP ${robotsResponse.status}`);
  if (!sitemapResponse.ok) issues.push(`sitemap.xml returned HTTP ${sitemapResponse.status}`);
  const robots = robotsResponse.ok ? await robotsResponse.text() : "";
  const sitemap = sitemapResponse.ok ? await sitemapResponse.text() : "";
  if (robots && /^\s*disallow:\s*\/\s*(?:#.*)?$/im.test(robots)) issues.push("robots.txt contains a site-wide Disallow rule");
  if (sitemap && !robots.toLowerCase().includes("sitemap:")) issues.push("robots.txt does not advertise the XML sitemap");

  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1].trim()).filter((url) => {
    try { return new URL(url).origin === base.origin; } catch { return false; }
  });
  if (!urls.length) issues.push("No same-origin URLs were found in sitemap.xml");

  const toolUrls = urls.filter((url) => new URL(url).pathname.startsWith("/tools/"));
  const sample = [...urls.slice(0, 3), ...toolUrls.slice(0, 9)];
  const pages = await Promise.all(sample.map(async (url) => {
    try {
      const response = await fetch(url, { cache: "no-store", redirect: "follow" });
      if (!response.ok) { issues.push(`Page returned HTTP ${response.status}: ${url}`); return { url, status: response.status, title: "", description: "", canonical: "", h1Count: 0, noindex: false, internalLinks: 0 }; }
      const html = await response.text();
      const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/\s+/g, " ").trim() || "";
      const description = extractMeta(html, "description");
      const canonical = html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i)?.[1]
        || html.match(/<link[^>]*href=["']([^"']+)["'][^>]*rel=["']canonical["'][^>]*>/i)?.[1] || "";
      const h1Count = (html.match(/<h1\b/gi) || []).length;
      const noindex = /<meta[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html);
      const internalLinks = [...html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["']/gi)]
        .filter((match) => { try { return new URL(match[1], base).origin === base.origin; } catch { return false; } }).length;
      if (!title) issues.push(`Missing title: ${url}`);
      if (!description) issues.push(`Missing meta description: ${url}`);
      if (!canonical) issues.push(`Missing canonical: ${url}`);
      if (h1Count !== 1) issues.push(`Expected one H1, found ${h1Count}: ${url}`);
      if (noindex) issues.push(`Page is marked noindex: ${url}`);
      if (internalLinks === 0) issues.push(`No internal links detected: ${url}`);
      return { url, status: response.status, title, description, canonical, h1Count, noindex, internalLinks };
    } catch {
      issues.push(`Could not fetch page: ${url}`);
      return { url, status: 0, title: "", description: "", canonical: "", h1Count: 0, noindex: false, internalLinks: 0 };
    }
  }));

  let searchConsole: Awaited<ReturnType<typeof getSearchConsoleReport>> | null = null;
  let inspections: Awaited<ReturnType<typeof inspectUrl>>[] = [];
  let googleError: string | null = null;
  const googleConfigured = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_REFRESH_TOKEN);
  if (googleConfigured) {
    try {
      const token = await refreshGoogleToken();
      if (token) {
        const analytics = await getSearchConsoleReport(token).catch((error) => {
          googleError = error instanceof Error ? error.message : "Search Console report failed";
          return null;
        });
        searchConsole = analytics;
        inspections = await Promise.all([...urls.slice(0, 3), ...urls.filter((url) => new URL(url).pathname.startsWith("/tools/")).slice(0, 7)].map((url) => inspectUrl(token, url)));
        for (const item of inspections) { if (item.verdict && item.verdict !== "PASS") issues.push(`Google index status ${item.verdict}: ${item.url}`); if (item.error) googleError = item.error; }


  return {
    checkedAt: new Date().toISOString(),
    site: SITE_URL,
    summary: {
      pagesSampled: pages.length,
      issuesFound: issues.length,
      inspectedUrls: inspections.length,
    },
    sitemap: { status: sitemapResponse.status, urlsFound: urls.length },
    robots: {
      status: robotsResponse.status,
      sitemapAdvertised: /(?:^|\\n)\\s*sitemap:/i.test(robots),
      siteWideDisallow: /^\\s*disallow:\\s*\\/\\s*(?:#.*)?$/im.test(robots),
    },
    pages,
    searchConsole,
    googleConfigured,
    googleError,
    issues,
    inspections,
  };
}

async function handleAudit(request: NextRequest) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "Unauthorized. Provide the SEO Autopilot key." }, { status: 401 });
  }
  try {
    const report = await runAudit();
    return NextResponse.json(report, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "SEO audit failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  return handleAudit(request);
}

export async function GET(request: NextRequest) {
  return handleAudit(request);
}
