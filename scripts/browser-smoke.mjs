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
    ["word-counter", "Hello world", /"Words": 2/i],
    ["case-converter", "hello utilora", /HELLO UTILORA/],
    ["json-formatter", '{"hello":"world"}', /"hello": "world"/],
    ["base64-encoder", "hello", /aGVsbG8=/],
    ["url-encoder", "hello world", /hello%20world/],
    ["percentage-calculator", "200, 10", /20/],
    ["bmi-calculator", "170, 65", /22\.5/i],
    ["temperature-converter", "0, C", /32\.00/],
    ["scientific-calculator", "sqrt(81)", /9/],
    ["gst-calculator", "1000, 18", /1180/],
    ["profit-margin-calculator", "600, 900", /33\.33/],
    ["ipv4-address-validator", "192.168.1.1", /Valid IPv4/],
    ["mac-address-formatter", "aabb.ccdd.eeff", /AA:BB:CC:DD:EE:FF/],
    ["binary-calculator", "1010 + 11", /1101/],
    ["number-to-words-converter", "123", /One hundred twenty-three/],
    ["remove-line-breaks", "line one\nline two", /line one line two/],
    ["sort-lines", "zeta\nAlpha\nbeta", /Alpha[\s\S]*beta[\s\S]*zeta/],
    ["url-slug-generator", "Hello World!", /hello-world/],
    ["binary-text-converter", "A", /01000001/],
    ["hex-text-converter", "A", /41/],
    ["average-calculator", "2, 4, 6", /^4$/],
    ["discount-calculator", "100, 20", /Sale price: 80\.00/],
    ["tip-calculator", "100, 10", /Total: 110\.00/],
    ["loan-payment-calculator", "1200, 0, 1", /100\.00/],
    ["random-number-generator", "5, 5", /^5$/],
    ["date-difference-calculator", "2026-01-01, 2026-01-03", /2 days/],
    ["line-counter", "a\n\nb", /Total lines: 3/],
    ["word-frequency-counter", "cat cat dog", /"cat",[\s\S]*2/],
    ["whitespace-cleaner", "  hello   world  ", /hello world/],
    ["json-minifier", '{"a": 1}', /{"a":1}/],
    ["html-entity-decoder", "&amp;", /^&$/],
    ["xml-validator", "<root/>", /Valid XML/],
    ["mortgage-calculator", "1200, 0, 1", /Estimated total monthly payment: 100\.00/],
    ["compound-interest-calculator", "1000, 10, 1, 1", /Final amount: 1100\.00/],
    ["sales-tax-calculator", "100, 10", /Total with tax: 110\.00/],
    ["rgb-to-hex-converter", "255, 0, 128", /#FF0080/],
    ["hex-to-rgb-converter", "#FF0080", /255, 0, 128/],
    ["unix-timestamp-converter", "0", /1970-01-01T00:00:00\.000Z/],
    ["time-duration-calculator", "09:00, 17:30", /8 hours, 30 minutes/],
    ["percentage-change-calculator", "100, 125", /25\.00% change/],
    ["ratio-simplifier", "24, 36", /^2:3$/],
    ["color-contrast-checker", "#FFFFFF, #000000", /21\.00:1/],
    ["date-add-or-subtract-calculator", "2026-01-01, 1", /2026-01-02/],
    ["weekday-finder", "2026-01-01", /Thursday/],
    ["number-base-converter", "FF, 16, 2", /^11111111$/],
    ["gcd-and-lcm-calculator", "24, 36", /GCD: 12[\s\S]*LCM: 72/],
    ["prime-number-checker", "13", /13 is prime/],
    ["factorial-calculator", "5", /5! = 120/],
    ["url-query-parser", "https://example.com/?a=1", /"value": "1"/],
    ["regex-tester", "cat\ncat dog", /"count": 1/],
    ["url-extractor", "Visit https://example.com now", /https:\/\/example\.com/],
    ["hashtag-extractor", "#AI #AI #Tools", /#AI[\s\S]*#Tools/],
    ["html-tag-stripper", "<p>Hello world</p>", /Hello world/],
    ["unicode-inspector", "A", /U\+0041/],
    ["line-difference-checker", "apple\n---\nbanana", /apple[\s\S]*banana/],
    ["length-converter", "1, km, m", /1000 m/],
    ["weight-converter", "1, kg, g", /1000 g/],
    ["volume-converter", "1, l, ml", /1000 ml/],
    ["area-converter", "1, m2, ft2", /10\.7/],
    ["speed-converter", "36, km\/h, m\/s", /10 m\/s/],
    ["data-storage-converter", "1, GB, MB", /1024\.0000 MB/],
    ["work-hours-calculator", "09:00, 17:30, 30", /8 hours, 0 minutes/],
    ["fuel-cost-calculator", "350, 18, 105", /Estimated cost: 2041\.67/],
    ["electricity-cost-calculator", "100, 5, 30, 8", /Estimated cost: 120\.00/],
    ["split-bill-calculator", "1200, 4, 10", /Each person pays: 330\.00/],
    ["unit-price-calculator", "250, 5", /Price per unit: 50\.0000/],
    ["markup-calculator", "800, 25", /Selling price: 1000\.00/],
    ["break-even-calculator", "10000, 100, 60", /Break-even units: 250/],
    ["vat-calculator", "100, 20", /Total including tax: 120\.00/],
    ["ip-subnet-calculator", "192.168.1.10/24", /Network: 192\.168\.1\.0\/24/],
    ["cron-expression-validator", "*/5 * * * *", /syntax looks valid/]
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
