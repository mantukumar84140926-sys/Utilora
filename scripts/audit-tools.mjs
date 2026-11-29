import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const homepage = read("../app/page.tsx");
const routePage = read("../app/tools/[slug]/page.tsx");
const sitemapPage = read("../app/sitemap.ts");

const homepageNames = [...homepage.matchAll(/\{name:"([^"]+)"/g)].map((match) => match[1]);
const routeSlugs = [...routePage.matchAll(/\{ slug:"([^"]+)"/g)].map((match) => match[1]);
const sitemapMatch = sitemapPage.match(/const toolSlugs = \[([\s\S]*?)\];/);
if (!sitemapMatch) throw new Error("Could not find the tool slug list in app/sitemap.ts");
const sitemapSlugs = [...sitemapMatch[1].matchAll(/"([a-z0-9-]+)"/g)].map((match) => match[1]);

const slugify = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const duplicates = (items) => [...new Set(items.filter((item, index) => items.indexOf(item) !== index))];
const homepageSlugs = homepageNames.map(slugify);
const missingRoutes = homepageSlugs.filter((slug) => !routeSlugs.includes(slug));
const missingSitemap = routeSlugs.filter((slug) => !sitemapSlugs.includes(slug));

const homeStart = homepage.indexOf("export default function Home()");
const homeEnd = homepage.indexOf('  <section id="about"', homeStart);
const workspace = homepage.slice(homeStart, homeEnd < 0 ? undefined : homeEnd);
const executionStart = homepage.indexOf("function runAdditionalTool");
const execution = homepage.slice(executionStart, homeStart);
const outputStart = homepage.indexOf("const output=useMemo", homeStart);
const outputEnd = homepage.indexOf("const openTool=", outputStart);
const outputLogic = homepage.slice(outputStart, outputEnd < 0 ? undefined : outputEnd);
const directHandlers = new Set(
  [...outputLogic.matchAll(/case"([^"]+)"/g)].map((match) => match[1]),
);
const helperHandlers = new Set([
  ...[...execution.matchAll(/name==="([^"]+)"/g)].map((match) => match[1]),
  ...[...execution.matchAll(/"([^"]+)":\\{/g)].map((match) => match[1]),
]);
const componentHandlers = new Set(
  [...workspace.matchAll(/active==="([^"]+)"/g)].map((match) => match[1]),
);
const missingHandlers = homepageNames.filter(
  (name) => !directHandlers.has(name) && !helperHandlers.has(name) && !componentHandlers.has(name),
);

const errors = [];
if (homepageNames.length !== 100) errors.push(`Expected 100 homepage tools; found ${homepageNames.length}`);
if (routeSlugs.length !== 100) errors.push(`Expected 100 SEO routes; found ${routeSlugs.length}`);
if (sitemapSlugs.length !== 100) errors.push(`Expected 100 tool sitemap entries; found ${sitemapSlugs.length}`);
if (duplicates(sitemapSlugs).length) errors.push(`Duplicate sitemap entries: ${duplicates(sitemapSlugs).join(", ")}`);
if (sitemapSlugs.some((slug) => !routeSlugs.includes(slug))) errors.push("Sitemap contains a tool route that does not exist");
if (duplicates(homepageNames).length) errors.push(`Duplicate homepage tools: ${duplicates(homepageNames).join(", ")}`);
if (duplicates(routeSlugs).length) errors.push(`Duplicate SEO routes: ${duplicates(routeSlugs).join(", ")}`);
if (missingRoutes.length) errors.push(`Missing SEO routes: ${missingRoutes.join(", ")}`);
if (missingSitemap.length) errors.push(`Missing sitemap entries: ${missingSitemap.join(", ")}`);
if (missingHandlers.length) errors.push(`Tools without a detected execution path: ${missingHandlers.join(", ")}`);

if (errors.length) {
  console.error("UTILORA tool audit failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log("UTILORA tool audit passed: 100 unique tools, 100 matching SEO routes, 100 sitemap entries, and execution paths detected.");
}
