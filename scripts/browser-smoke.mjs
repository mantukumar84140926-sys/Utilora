import { chromium } from "playwright";

const baseURL = process.env.BASE_URL || "http://127.0.0.1:3000";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
const failures = [];
const checks = [];

page.on("pageerror", error => failures.push("Browser error: " + error.message));

try {
  await page.goto(baseURL, { waitUntil: "networkidle" });
  const tools = await page.locator('a.tool-card[href^="/tools/"]').evaluateAll(links =>
    links.map(link => ({
      name: link.querySelector(".tool-card-title")?.textContent?.trim() || "",
      slug: new URL(link.href).pathname.split("/").filter(Boolean).at(-1) || ""
    }))
  );

  if (tools.length !== 100) throw new Error(`Expected 100 tool cards, found ${tools.length}`);
  checks.push(`Tool directory count: ${tools.length}/100`);

  for (const tool of tools) {
    try {
      await page.goto(`${baseURL}/?tool=${encodeURIComponent(tool.slug)}#toolbox`, { waitUntil: "domcontentloaded" });
      await page.locator("#toolbox h2").filter({ hasText: tool.name }).waitFor({ state: "visible", timeout: 8000 });
      checks.push(`OPEN OK: ${tool.name}`);
    } catch (error) {
      failures.push(`OPEN FAILED: ${tool.name} (${String(error).slice(0, 180)})`);
    }
  }

  const cases = [
    ["word-counter", "Hello world from Utilora", /2 words/i],
    ["case-converter", "hello utilora", /HELLO UTILORA/],
    ["json-formatter", '{"hello":"world"}', /"hello": "world"/],
    ["base64-encoder", "hello", /aGVsbG8=/],
    ["url-encoder", "hello world", /hello%20world/],
    ["percentage-calculator", "200, 10", /20/],
    ["bmi-calculator", "70, 175", /22\.86/],
    ["temperature-converter", "0", /32/],
    ["scientific-calculator", "sqrt(81)", /9/],
    ["gst-calculator", "1000, 18", /1180/],
    ["profit-margin-calculator", "600, 900", /33\.33/],
    ["ipv4-address-validator", "192.168.1.1", /Valid IPv4/],
    ["mac-address-formatter", "aabb.ccdd.eeff", /AA:BB:CC:DD:EE:FF/],
    ["binary-calculator", "1010 + 11", /1101/],
    ["number-to-words-converter", "123", /One hundred twenty-three/]
  ];

  for (const [slug, input, expected] of cases) {
    try {
      await page.goto(`${baseURL}/?tool=${slug}#toolbox`, { waitUntil: "domcontentloaded" });
      const field = page.locator("#toolbox textarea").first();
      await field.waitFor({ state: "visible", timeout: 8000 });
      await field.fill(input);
      await page.waitForTimeout(150);
      const result = (await page.locator("#toolbox pre").first().innerText()).trim();
      if (!expected.test(result)) throw new Error(`Unexpected result: ${result}`);
      checks.push(`FUNCTION OK: ${slug}`);
    } catch (error) {
      failures.push(`FUNCTION FAILED: ${slug} (${String(error).slice(0, 220)})`);
    }
  }

  console.log(checks.join("\n"));
  console.log(`\nPASSED CHECKS: ${checks.length}`);
  console.log(`FAILED CHECKS: ${failures.length}`);
  if (failures.length) {
    console.error(failures.join("\n"));
    process.exitCode = 1;
  }
} finally {
  await browser.close();
}
