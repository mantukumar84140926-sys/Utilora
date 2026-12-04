import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const homepage = read("../components/UtiloraApp.tsx");
const routePage = read("../app/tools/[slug]/page.tsx");
const sitemapPage = read("../app/sitemap.ts");
const layoutPage = read("../app/layout.tsx");
const robotsPage = read("../app/robots.ts");

const homepageNames = [...homepage.matchAll(/\{name:"([^"]+)"/g)].map((match) => match[1]);
const routeRecords = [...routePage.matchAll(/\{ slug:"([^"]+)", name:"([^"]+)", description:"([^"]+)",(?: seoDescription:"[^"]+",)? category:"([^"]+)", example:"([^"]+)", steps:\[([^\]]+)\](?:, guide:"[^"]*")? \}/g)];
const routeSlugs = routeRecords.map((match) => match[1]);
const routeNames = routeRecords.map((match) => match[2]);
const descriptions = routeRecords.map((match) => match[3]);
const examples = routeRecords.map((match) => match[5]);
const sitemapMatch = sitemapPage.match(/const toolSlugs = \[([\s\S]*?)\];/);
if (!sitemapMatch) throw new Error("Could not find the tool slug list in app/sitemap.ts");
const sitemapSlugs = [...sitemapMatch[1].matchAll(/"([a-z0-9-]+)"/g)].map((match) => match[1]);

const slugify = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const duplicates = (items) => [...new Set(items.filter((item, index) => items.indexOf(item) !== index))];
const homepageSlugs = homepageNames.map(slugify);
const missingRoutes = homepageSlugs.filter((slug) => !routeSlugs.includes(slug));
const missingSitemap = routeSlugs.filter((slug) => !sitemapSlugs.includes(slug));
const missingHomepageNames = routeNames.filter((name) => !homepageNames.includes(name));
const missingRouteNames = homepageNames.filter((name) => !routeNames.includes(name));

const homeStart = homepage.indexOf("export default function UtiloraApp(");
const homeEnd = homepage.indexOf('  <section id="about"', homeStart);
const workspace = homepage.slice(homeStart, homeEnd < 0 ? undefined : homeEnd);
const executionStart = homepage.indexOf("function runAdditionalTool");
const execution = homepage.slice(executionStart, homeStart);
const outputStart = homepage.indexOf("const output=useMemo", homeStart);
const outputEnd = homepage.indexOf("const openTool=", outputStart);
const outputLogic = homepage.slice(outputStart, outputEnd < 0 ? undefined : outputEnd);
const directHandlers = new Set([...outputLogic.matchAll(/case"([^"]+)"/g)].map((match) => match[1]));
const helperHandlers = new Set([
  ...[...execution.matchAll(/name==="([^"]+)"/g)].map((match) => match[1]),
  ...[...execution.matchAll(/"([^"]+)":\{/g)].map((match) => match[1]),
]);
const unitBlock = execution.match(/const units:Record<string,Record<string,number>>=\{([\s\S]*?)\n \};/);
const unitHandlers = new Set(
  [...(unitBlock?.[1] ?? "").matchAll(/"([^"]+)":\{/g)].map((match) => match[1]),
);
for (const name of unitHandlers) helperHandlers.add(name);
const componentHandlers = new Set([...workspace.matchAll(/active==="([^"]+)"/g)].map((match) => match[1]));
const missingHandlers = homepageNames.filter(
  (name) => !directHandlers.has(name) && !helperHandlers.has(name) && !componentHandlers.has(name),
);

const errors = [];
if (homepageNames.length !== 100) errors.push("Expected 100 homepage tools; found " + homepageNames.length);
if (routeRecords.length !== 100) errors.push("Expected 100 complete SEO tool records; found " + routeRecords.length);
if (sitemapSlugs.length !== 100) errors.push("Expected 100 tool sitemap entries; found " + sitemapSlugs.length);
if (duplicates(sitemapSlugs).length) errors.push("Duplicate sitemap entries: " + duplicates(sitemapSlugs).join(", "));
if (sitemapSlugs.some((slug) => !routeSlugs.includes(slug))) errors.push("Sitemap contains a tool route that does not exist");
if (duplicates(homepageNames).length) errors.push("Duplicate homepage tools: " + duplicates(homepageNames).join(", "));
if (duplicates(routeSlugs).length) errors.push("Duplicate SEO routes: " + duplicates(routeSlugs).join(", "));
if (duplicates(descriptions).length) errors.push("SEO tool descriptions must be unique and useful per route");
if (duplicates(examples).length) errors.push("SEO tool examples must be unique and specific per route");
if (missingRoutes.length) errors.push("Missing SEO routes: " + missingRoutes.join(", "));
if (missingSitemap.length) errors.push("Missing sitemap entries: " + missingSitemap.join(", "));
if (missingHomepageNames.length) errors.push("SEO pages not present in the homepage catalogue: " + missingHomepageNames.join(", "));
if (missingRouteNames.length) errors.push("Homepage tools missing SEO pages: " + missingRouteNames.join(", "));
if (missingHandlers.length) errors.push("Tools without a detected execution path: " + missingHandlers.join(", "));
if (!routePage.includes("generateStaticParams") || !routePage.includes("generateMetadata")) errors.push("SEO tool routes must be statically enumerated and have per-tool metadata");
if (!routePage.includes('alternates: { canonical: "/tools/" + tool.slug }')) errors.push("SEO tool pages must define a canonical URL");
if (!routePage.includes('"@type": "WebApplication"')) errors.push("SEO tool pages must include WebApplication structured data");
if (routePage.includes('"@type": "FAQPage"')) errors.push("Do not emit FAQPage rich-result schema; keep FAQs visible as page content only.");
if (!layoutPage.includes("metadataBase: new URL(siteUrl)")) errors.push("Root metadataBase is missing");
if (!robotsPage.includes("sitemap:")) errors.push("robots.txt must advertise the sitemap");

if (errors.length) {
  console.error("UTILORA tool audit failed:");
  for (const error of errors) console.error("- " + error);
  process.exitCode = 1;
} else {
  console.log("UTILORA audit passed: 100 unique tools, 100 unique SEO descriptions/examples, matching canonical routes and sitemap entries, WebApplication structured data, and execution paths detected.");
}
