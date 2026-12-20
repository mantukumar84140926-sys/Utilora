"use client";

import { useState } from "react";

type Report = {
  checkedAt: string;
  site: string;
  summary: { pagesSampled: number; issuesFound: number; inspectedUrls: number };
  sitemap: { status: number; urlsFound: number };
  robots: { status: number; sitemapAdvertised: boolean; siteWideDisallow: boolean };
  searchConsole: { period: string; clicks: number; impressions: number; averageCtr: number; averagePosition: number } | null;
  googleConfigured: boolean;
  googleError: string | null;
  issues: string[];
  inspections: Array<{ url: string; verdict?: string; coverageState?: string; error?: string }>;
};

export default function SeoAutopilotPage() {
  const [secret, setSecret] = useState("");
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function runAudit() {
    setLoading(true);
    setError("");
    setReport(null);
    try {
      const response = await fetch("/api/seo-autopilot", {
        method: "POST",
        headers: { "x-seo-secret": secret },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not run SEO audit");
      setReport(data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not run SEO audit");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 py-12 text-slate-900">
      <a href="/" className="text-sm font-semibold text-green-700 hover:underline">← Back to Utilora</a>
      <header className="mt-8">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-green-700">Utilora monitoring</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">SEO Autopilot</h1>
        <p className="mt-3 max-w-2xl leading-7 text-slate-600">Run a protected technical SEO audit, check sitemap and robots signals, sample important pages, and review Google Search Console data when credentials are connected.</p>
      </header>
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <label htmlFor="seo-secret" className="block text-sm font-semibold">SEO Autopilot access key</label>
        <input id="seo-secret" type="password" value={secret} onChange={(event) => setSecret(event.target.value)} placeholder="Enter the SEO_AUTOPILOT_SECRET value" className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-green-700" autoComplete="off" />
        <button onClick={runAudit} disabled={!secret || loading} className="mt-4 rounded-xl bg-green-700 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{loading ? "Scanning Utilora…" : "Run SEO audit"}</button>
        <p className="mt-3 text-xs leading-5 text-slate-500">This page does not store your key. Keep it private. Automated daily scans use Vercel Cron and CRON_SECRET.</p>
        {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      </section>
      {report && <section className="mt-8 space-y-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Sitemap URLs", report.sitemap.urlsFound],
            ["Pages sampled", report.summary.pagesSampled],
            ["Technical issues", report.summary.issuesFound],
            ["URLs inspected", report.summary.inspectedUrls],
          ].map(([label, value]) => <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold tabular-nums">{value}</p></div>)}
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-bold">Google Search Console</h2>
          {report.searchConsole ? <p className="mt-3 text-sm leading-7 text-slate-700">{report.searchConsole.clicks} clicks · {report.searchConsole.impressions} impressions · {(report.searchConsole.averageCtr * 100).toFixed(2)}% average CTR · average position {report.searchConsole.averagePosition.toFixed(1)} <span className="block text-xs text-slate-500">{report.searchConsole.period}</span></p> : <p className="mt-2 text-sm text-slate-600">{report.googleError || (report.googleConfigured ? "Google data is not available yet." : "Google Search Console credentials are not configured in this Vercel project.")}</p>}
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-bold">Technical findings</h2>
          {report.issues.length ? <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">{report.issues.map((issue, index) => <li key={index}>{issue}</li>)}</ul> : <p className="mt-3 text-sm text-green-700">No issues detected in this scan.</p>}
        </div>
        {report.inspections.length > 0 && <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-bold">Google URL inspection sample</h2>
          <ul className="mt-3 space-y-3 text-sm">{report.inspections.map((item) => <li key={item.url} className="border-b border-slate-100 pb-3"><p className="break-all font-medium">{item.url}</p><p className="mt-1 text-slate-600">{item.error || `${item.verdict} · ${item.coverageState}`}</p></li>)}</ul>
        </div>}
        <p className="text-xs text-slate-500">Last scan: {new Date(report.checkedAt).toLocaleString()}</p>
      </section>}
    </main>
  );
}
