import { chromium } from "playwright";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { isIP } from "node:net";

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

  const special = async (name, action) => {
    try {
      await action();
      checks.push(`FUNCTION OK: ${name}`);
    } catch (error) {
      failures.push(`FUNCTION FAILED: ${name} (${String(error).slice(0, 240)})`);
    }
  };

  // Regression coverage: content headers inside category/tool pages must not inherit
  // the fixed-height sticky navigation header styles.
  await special("category-pages-mobile-layout-and-header-spacing", async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const category of ["text", "developer", "calculator", "security", "everyday"]) {
      await page.goto(`${baseURL}/categories/${category}`, { waitUntil: "domcontentloaded" });
      const contentHeader = page.locator("main > header");
      await contentHeader.waitFor({ state: "visible", timeout: 8000 });
      const headerHeight = await contentHeader.evaluate(el => el.getBoundingClientRect().height);
      if (headerHeight < 120) throw new Error(`${category} content header is clipped (${headerHeight}px)`);
      const heading = page.locator("#category-tools-heading");
      const intro = contentHeader.locator("p").last();
      const [headingBox, introBox] = await Promise.all([heading.boundingBox(), intro.boundingBox()]);
      if (!headingBox || !introBox || headingBox.y < introBox.y + introBox.height - 2) {
        throw new Error(`${category} heading overlaps its introductory content`);
      }
      if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2)) {
        throw new Error(`${category} category page overflows horizontally on mobile`);
      }
    }
    await page.setViewportSize({ width: 1280, height: 900 });
  });
  const openTool = async slug => {
    await page.goto(`${baseURL}/?tool=${slug}#toolbox`, { waitUntil: "domcontentloaded" });
    await page.locator("#toolbox h2").waitFor({ state: "visible", timeout: 8000 });
  };
  const resultText = async () => (await page.locator("#toolbox pre").first().innerText()).trim();

  await special("password-generator", async () => {
    await openTool("password-generator");
    const value = await resultText();
    if (value.length < 8) throw new Error("Generated password is too short");
  });
  await special("uuid-generator", async () => {
    await openTool("uuid-generator");
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(await resultText())) {
      throw new Error("Invalid UUID v4 output");
    }
  });
  await special("ipv6-address-validator", async () => {
    await openTool("ipv6-address-validator");
    await page.locator("#toolbox textarea").first().fill("2001:db8::1");
    if (!/Valid IPv6 address/.test(await resultText())) throw new Error("Valid IPv6 input was rejected");
  });
  await special("age-calculator", async () => {
    await openTool("age-calculator");
    await page.locator("#toolbox textarea").first().fill("2000-01-01");
    if (!/years/.test(await resultText())) throw new Error("Age result missing");
  });
  await special("time-zone-converter", async () => {
    await openTool("time-zone-converter");
    await page.locator("#toolbox textarea").first().fill("2026-01-01T12:00, Asia/Kolkata");
    if (!/2026/.test(await resultText())) throw new Error("Time-zone conversion missing");
  });
  await special("world-clock", async () => {
    await openTool("world-clock");
    await page.locator("#toolbox textarea").first().fill("Asia/Kolkata, Europe/London");
    const value = await resultText();
    if (!/Asia\/Kolkata/.test(value) || !/Europe\/London/.test(value)) throw new Error("World clock zones missing");
  });
  await special("countdown-calculator", async () => {
    await openTool("countdown-calculator");
    await page.locator("#toolbox textarea").first().fill("2099-12-31T23:59");
    if (!/days/.test(await resultText())) throw new Error("Countdown result missing");
  });
  await special("business-days-calculator", async () => {
    await openTool("business-days-calculator");
    await page.locator("#toolbox textarea").first().fill("2026-11-02, 2026-11-06");
    if (!/5 weekdays/.test(await resultText())) throw new Error("Expected five weekdays");
  });
  await special("week-number-calculator", async () => {
    await openTool("week-number-calculator");
    await page.locator("#toolbox textarea").first().fill("2026-01-01");
    if (!/ISO week 1, 2026/.test(await resultText())) throw new Error("Incorrect ISO week result");
  });
  await special("random-list-picker", async () => {
    await openTool("random-list-picker");
    await page.locator("#toolbox textarea").first().fill("apple\nbanana");
    if (!["apple", "banana"].includes(await resultText())) throw new Error("Picked value not in list");
  });
  await special("random-team-generator", async () => {
    await openTool("random-team-generator");
    await page.locator("#toolbox textarea").first().fill("2\nA\nB\nC\nD");
    if (!/Team 1:[\s\S]*Team 2:/.test(await resultText())) throw new Error("Team output missing");
  });
  await special("coin-flip", async () => {
    await openTool("coin-flip");
    if (!/^(Heads|Tails)$/.test(await resultText())) throw new Error("Invalid coin result");
  });
  await special("dice-roller", async () => {
    await openTool("dice-roller");
    await page.locator("#toolbox textarea").first().fill("2, 6");
    if (!/Rolls:/.test(await resultText())) throw new Error("Dice roll output missing");
  });
  await special("currency-converter", async () => {
    await openTool("currency-converter");
    const selects = page.locator("#toolbox select");
    await selects.nth(0).selectOption("USD");
    await selects.nth(1).selectOption("USD");
    await page.getByText("same currency", { exact: false }).waitFor({ state: "visible", timeout: 5000 });
    if (!await page.getByText("$1.00", { exact: false }).count()) throw new Error("Same-currency amount missing");
  });
  await special("qr-code-generator", async () => {
    await openTool("qr-code-generator");
    await page.getByRole("button", { name: "Generate QR code" }).click();
    await page.locator('#toolbox img[alt="Generated QR code"]').waitFor({ state: "visible", timeout: 10000 });
  });
  await special("wi-fi-qr-code-generator", async () => {
    await openTool("wi-fi-qr-code-generator");
    await page.getByLabel("Network name (SSID)").fill("Utilora-Test-WiFi");
    await page.getByLabel("Wi-Fi password").fill("test-password-123");
    await page.getByRole("button", { name: "Generate Wi-Fi QR code" }).click();
    await page.locator('#toolbox img[alt="Wi-Fi QR code"]').waitFor({ state: "visible", timeout: 10000 });
  });
  await special("typing-speed-test", async () => {
    await openTool("typing-speed-test");
    await page.getByRole("button", { name: "Start test" }).click();
    const field = page.locator("#toolbox textarea").last();
    await field.waitFor({ state: "visible" });
    await field.fill("Modern digital");
    if (await field.isDisabled()) throw new Error("Typing input remained disabled");
  });
  await special("online-stopwatch", async () => {
    await openTool("online-stopwatch");
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.waitForTimeout(1100);
    const value = await page.locator("#toolbox").innerText();
    if (!/00:00:0[1-9]/.test(value)) throw new Error("Stopwatch did not advance");
  });
  await special("online-timer", async () => {
    await openTool("online-timer");
    await page.locator("#toolbox textarea").first().fill("60");
    await page.getByRole("button", { name: "Start", exact: true }).click();
    if (!/01:00/.test(await page.locator("#toolbox").innerText())) throw new Error("Timer did not start at 60 seconds");
  });
  await special("text-to-speech", async () => {
    await openTool("text-to-speech");
    await page.locator("#toolbox textarea").first().fill("Hello from Utilora");
    await page.getByRole("button", { name: "Speak text" }).click();
    if (!/Ready to read aloud/.test(await page.locator("#toolbox").innerText())) throw new Error("Speech action did not accept text");
    await page.getByRole("button", { name: "Stop" }).click();
  });

  const pngBase64 = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    const pixels = ctx.createImageData(256, 256);
    for (let i = 0; i < pixels.data.length; i += 4) {
      pixels.data[i] = (i * 17) % 256;
      pixels.data[i + 1] = (i * 29) % 256;
      pixels.data[i + 2] = (i * 43) % 256;
      pixels.data[i + 3] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
    return canvas.toDataURL("image/png").split(",")[1];
  });
  const imageFile = { name: "utilora-test.png", mimeType: "image/png", buffer: Buffer.from(pngBase64, "base64") };
  const pdfDoc = await PDFDocument.create();
  const pdfPage = pdfDoc.addPage([300, 300]);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < 20; i++) pdfPage.drawText("Utilora browser test PDF page " + i, { x: 20, y: 270 - i * 10, size: 8, font });
  const pdfBytes = Buffer.from(await pdfDoc.save());
  const pdfFile = { name: "utilora-test.pdf", mimeType: "application/pdf", buffer: pdfBytes };
  const pdfFileTwo = { name: "utilora-test-two.pdf", mimeType: "application/pdf", buffer: pdfBytes };
  const compressionPngBase64 = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1024;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not create compression test image");
    const pixels = context.createImageData(canvas.width, canvas.height);
    let seed = 123456789;
    for (let i = 0; i < pixels.data.length; i += 4) {
      seed = (1664525 * seed + 1013904223) >>> 0;
      pixels.data[i] = seed & 255;
      pixels.data[i + 1] = (seed >>> 8) & 255;
      pixels.data[i + 2] = (seed >>> 16) & 255;
      pixels.data[i + 3] = 255;
    }
    context.putImageData(pixels, 0, 0);
    return canvas.toDataURL("image/png").split(",")[1];
  });
  const compressionDoc = await PDFDocument.create();
  const compressionPage = compressionDoc.addPage([595.28, 841.89]);
  const embeddedNoise = await compressionDoc.embedPng(Buffer.from(compressionPngBase64, "base64"));
  compressionPage.drawImage(embeddedNoise, { x: 0, y: 0, width: 595.28, height: 841.89 });
  const compressionPdfBytes = Buffer.from(await compressionDoc.save());
  const compressionPdfFile = { name: "utilora-compression-fixture.pdf", mimeType: "application/pdf", buffer: compressionPdfBytes };

  await special("image-resizer", async () => {
    await openTool("image-resizer");
    await page.locator('#toolbox input[type="file"]').setInputFiles(imageFile);
    await page.locator('#toolbox input[type="number"]').first().fill("100");
    await page.getByRole("button", { name: "Resize image" }).click();
    await page.getByText(/Resized image ready/).waitFor({ state: "visible", timeout: 10000 });
  });
  await special("image-format-converter", async () => {
    await openTool("image-format-converter");
    await page.locator('#toolbox input[type="file"]').setInputFiles(imageFile);
    await page.locator("#toolbox select").selectOption("image/jpeg");
    await page.getByRole("button", { name: "Convert image" }).click();
    await page.getByText("Converted image ready").waitFor({ state: "visible", timeout: 10000 });
  });
  await special("image-compressor", async () => {
    await openTool("image-compressor");
    await page.locator('#toolbox input[type="file"]').setInputFiles(imageFile);
    await page.getByRole("button", { name: "Compress image" }).click();
    await page.waitForFunction(() => {
      const text = document.querySelector("#toolbox")?.textContent || "";
      return text.includes("Compressed image ready") || text.includes("did not get smaller");
    }, null, { timeout: 15000 });
  });
  await special("jpg-to-pdf", async () => {
    await openTool("jpg-to-pdf");
    await page.locator('#toolbox input[type="file"]').setInputFiles(imageFile);
    await page.locator("#toolbox").getByRole("button", { name: "Convert to PDF", exact: true }).click();
    await page.getByText("PDF ready").waitFor({ state: "visible", timeout: 15000 });
  });
  await special("merge-pdf", async () => {
    await openTool("merge-pdf");
    await page.locator('#toolbox input[type="file"]').setInputFiles([pdfFile, pdfFileTwo]);
    await page.getByRole("button", { name: "Merge PDFs" }).click();
    await page.getByText("Your PDF is ready").waitFor({ state: "visible", timeout: 15000 });
  });
  await special("split-pdf", async () => {
    await openTool("split-pdf");
    await page.locator('#toolbox input[type="file"]').setInputFiles(pdfFile);
    await page.locator('#toolbox input:not([type="file"])').first().fill("1");
    await page.getByRole("button", { name: "Extract pages" }).click();
    await page.getByText("Your PDF is ready").waitFor({ state: "visible", timeout: 15000 });
  });
  await special("pdf-to-jpg", async () => {
    await openTool("pdf-to-jpg");
    await page.locator('#toolbox input[type="file"]').setInputFiles(pdfFile);
    await page.getByRole("button", { name: "Convert PDF to images" }).click();
    await page.getByText(/1 image\(s\) ready/).waitFor({ state: "visible", timeout: 20000 });
  });
  await special("pdf-compressor", async () => {
    await openTool("pdf-compressor");
    await page.locator('#toolbox input[type="file"]').setInputFiles(pdfFile);
    await page.getByRole("button", { name: "Compress PDF" }).click();
    await page.waitForFunction(() => {
      const text = document.querySelector("#toolbox")?.textContent || "";
      return text.includes("PDF compressed successfully") || text.includes("did not get smaller");
    }, null, { timeout: 20000 });
  });
  await special("my-ip-address", async () => {
    await openTool("my-ip-address");
    await page.getByRole("button", { name: "Show my IP" }).click();
    await page.waitForFunction(() => {
      const text = document.querySelector("#toolbox")?.textContent || "";
      return /Your public IP address|Could not retrieve your public IP/.test(text);
    }, { timeout: 15000 });
  });


  // Verify that generated files contain usable output, not only a success label.
  const readDownload = async () => {
    const link = page.locator('#toolbox a[download]').first();
    await link.waitFor({ state: "visible", timeout: 10000 });
    const href = await link.getAttribute("href");
    if (!href) throw new Error("Download link has no file URL");
    return await page.evaluate(async url => {
      const response = await fetch(url);
      if (!response.ok) throw new Error("Could not read generated download");
      const blob = await response.blob();
      return { type: blob.type, size: blob.size, base64: await new Promise(resolve => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
        reader.readAsDataURL(blob);
      }) };
    }, href);
  };

  await special("image-resizer-output-integrity", async () => {
    await openTool("image-resizer");
    await page.locator('#toolbox input[type="file"]').setInputFiles(imageFile);
    await page.locator('#toolbox input[type="number"]').first().fill("100");
    await page.getByRole("button", { name: "Resize image" }).click();
    await page.getByText(/Resized image ready/).waitFor({ state: "visible", timeout: 10000 });
    const output = await readDownload();
    const info = await page.evaluate(async base64 => {
      const blob = await (await fetch("data:application/octet-stream;base64," + base64)).blob();
      const bitmap = await createImageBitmap(blob);
      const value = { width: bitmap.width, height: bitmap.height };
      bitmap.close();
      return value;
    }, output.base64);
    if (info.width !== 100 || info.height !== 100 || output.size < 100) throw new Error("Resized file dimensions or bytes are invalid");
  });

  await special("image-format-output-integrity", async () => {
    await openTool("image-format-converter");
    await page.locator('#toolbox input[type="file"]').setInputFiles(imageFile);
    await page.locator("#toolbox select").selectOption("image/jpeg");
    await page.getByRole("button", { name: "Convert image" }).click();
    await page.getByText("Converted image ready").waitFor({ state: "visible", timeout: 10000 });
    const output = await readDownload();
    if (output.type !== "image/jpeg" || output.size < 100) throw new Error("Converted file is not a valid JPEG blob");
  });

  await special("jpg-to-pdf-output-integrity", async () => {
    await openTool("jpg-to-pdf");
    await page.locator('#toolbox input[type="file"]').setInputFiles(imageFile);
    await page.locator("#toolbox").getByRole("button", { name: "Convert to PDF", exact: true }).click();
    await page.getByText("PDF ready").waitFor({ state: "visible", timeout: 15000 });
    const output = await readDownload();
    const parsed = await PDFDocument.load(Buffer.from(output.base64, "base64"));
    if (parsed.getPageCount() !== 1 || output.type !== "application/pdf") throw new Error("Image-to-PDF output did not parse as a one-page PDF");
  });

  await special("merge-pdf-output-integrity", async () => {
    await openTool("merge-pdf");
    await page.locator('#toolbox input[type="file"]').setInputFiles([pdfFile, pdfFileTwo]);
    await page.getByRole("button", { name: "Merge PDFs" }).click();
    await page.getByText("Your PDF is ready").waitFor({ state: "visible", timeout: 15000 });
    const output = await readDownload();
    const parsed = await PDFDocument.load(Buffer.from(output.base64, "base64"));
    if (parsed.getPageCount() !== 2) throw new Error("Merged PDF should contain two pages");
  });

  await special("split-pdf-output-integrity", async () => {
    await openTool("split-pdf");
    await page.locator('#toolbox input[type="file"]').setInputFiles(pdfFile);
    await page.locator('#toolbox input:not([type="file"])').first().fill("1");
    await page.getByRole("button", { name: "Extract pages" }).click();
    await page.getByText("Your PDF is ready").waitFor({ state: "visible", timeout: 15000 });
    const output = await readDownload();
    const parsed = await PDFDocument.load(Buffer.from(output.base64, "base64"));
    if (parsed.getPageCount() !== 1) throw new Error("Extracted PDF should contain one page");
  });

  await special("pdf-compressor-output-integrity", async () => {
    await openTool("pdf-compressor");
    await page.locator('#toolbox input[type="file"]').setInputFiles(compressionPdfFile);
    await page.locator("#toolbox select").selectOption("small");
    await page.getByRole("button", { name: "Compress PDF" }).click();
    await page.getByText("PDF compressed successfully").waitFor({ state: "visible", timeout: 25000 });
    const output = await readDownload();
    const parsed = await PDFDocument.load(Buffer.from(output.base64, "base64"));
    if (parsed.getPageCount() !== 1 || output.type !== "application/pdf") throw new Error("Compressed PDF output is invalid");
    if (output.size >= compressionPdfBytes.length) throw new Error("PDF compressor reported success without reducing file size");
  });

  await special("pdf-to-jpg-output-integrity", async () => {
    await openTool("pdf-to-jpg");
    await page.locator('#toolbox input[type="file"]').setInputFiles(pdfFile);
    await page.getByRole("button", { name: "Convert PDF to images" }).click();
    await page.getByText(/1 image\(s\) ready/).waitFor({ state: "visible", timeout: 20000 });
    const link = page.locator('#toolbox a[download]').first();
    const href = await link.getAttribute("href");
    if (!href) throw new Error("Converted page has no downloadable image");
    const dimensions = await page.evaluate(async url => {
      const blob = await (await fetch(url)).blob();
      const bitmap = await createImageBitmap(blob);
      const value = { width: bitmap.width, height: bitmap.height, type: blob.type, size: blob.size };
      bitmap.close();
      return value;
    }, href);
    if (dimensions.width < 1 || dimensions.height < 1 || dimensions.type !== "image/jpeg" || dimensions.size < 100) {
      throw new Error("PDF page image is invalid");
    }
  });

  await special("qr-code-output-integrity", async () => {
    await openTool("qr-code-generator");
    await page.getByLabel("Website URL or text").fill("https://utilora-ten.vercel.app/test");
    await page.getByRole("button", { name: "Generate QR code" }).click();
    const image = page.locator('#toolbox img[alt="Generated QR code"]');
    await image.waitFor({ state: "visible", timeout: 10000 });
    const dimensions = await image.evaluate(img => ({ width: img.naturalWidth, height: img.naturalHeight, src: img.src }));
    if (dimensions.width !== 320 || dimensions.height !== 320 || !dimensions.src.startsWith("data:image/png")) {
      throw new Error("QR output is not a valid 320px PNG");
    }
    if (!await page.locator('#toolbox a[download]').count()) throw new Error("QR download link missing");
  });

  await special("wifi-qr-output-integrity", async () => {
    await openTool("wi-fi-qr-code-generator");
    await page.getByLabel("Network name (SSID)").fill("Utilora-Test-WiFi");
    await page.getByLabel("Wi-Fi password").fill("test-password-123");
    await page.getByRole("button", { name: "Generate Wi-Fi QR code" }).click();
    const image = page.locator('#toolbox img[alt="Wi-Fi QR code"]');
    await image.waitFor({ state: "visible", timeout: 10000 });
    const dimensions = await image.evaluate(img => ({ width: img.naturalWidth, height: img.naturalHeight, src: img.src }));
    if (dimensions.width < 1 || dimensions.height < 1 || !dimensions.src.startsWith("data:image/png")) {
      throw new Error("Wi-Fi QR output is not a decodable PNG: " + JSON.stringify(dimensions));
    }
    const downloadHref = await page.locator('#toolbox a[download]').getAttribute("href");
    if (!downloadHref?.startsWith("data:image/png")) throw new Error("Wi-Fi QR download is missing or not PNG");
  });

  await special("typing-speed-live-metrics", async () => {
    await openTool("typing-speed-test");
    await page.getByRole("button", { name: "Start test" }).click();
    const field = page.locator("#toolbox textarea").last();
    await field.fill("Modern digital");
    const panel = await page.locator("#toolbox").innerText();
    if (!/100%/.test(panel) || !/WPM/.test(panel)) throw new Error("Typing accuracy/WPM metrics did not update");
  });

  await special("timer-countdown-progress", async () => {
    await openTool("online-timer");
    await page.locator("#toolbox textarea").first().fill("60");
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.waitForTimeout(1200);
    const panel = await page.locator("#toolbox").innerText();
    if (!/00:59/.test(panel)) throw new Error("Timer did not count down after starting");
  });


  // Deeper integration and validation checks: exercise both success and failure paths.
  await special("currency-live-rate-response", async () => {
    await page.route("https://api.frankfurter.dev/v2/rate/**", route => route.fulfill({
      status: 200, contentType: "application/json",
      body: JSON.stringify({ date: "2026-11-27", base: "USD", quote: "EUR", rate: 0.925 })
    }));
    await openTool("currency-converter");
    await page.locator('#toolbox input[type="number"]').fill("10");
    await page.locator("#toolbox select").nth(0).selectOption("USD");
    await page.locator("#toolbox select").nth(1).selectOption("EUR");
    await page.getByText("€9.25", { exact: false }).waitFor({ state: "visible", timeout: 5000 });
    if (!/2026-11-27/.test(await page.locator("#toolbox").innerText())) throw new Error("Currency rate date missing");
    await page.unroute("https://api.frankfurter.dev/v2/rate/**");
  });

  await special("currency-rate-error-state", async () => {
    await page.route("https://api.frankfurter.dev/v2/rate/**", route => route.fulfill({
      status: 503, contentType: "application/json", body: JSON.stringify({ message: "temporarily unavailable" })
    }));
    await openTool("currency-converter");
    await page.locator("#toolbox select").nth(0).selectOption("GBP");
    await page.locator("#toolbox select").nth(1).selectOption("INR");
    await page.getByText(/Exchange rate is temporarily unavailable/).waitFor({ state: "visible", timeout: 5000 });
    await page.unroute("https://api.frankfurter.dev/v2/rate/**");
  });

  await special("public-ip-valid-response", async () => {
    await page.route("https://api.ipify.org/**", route => route.fulfill({
      status: 200, contentType: "application/json", body: JSON.stringify({ ip: "203.0.113.42" })
    }));
    await openTool("my-ip-address");
    await page.getByRole("button", { name: "Show my IP" }).click();
    await page.getByText("203.0.113.42", { exact: true }).waitFor({ state: "visible", timeout: 5000 });
    await page.unroute("https://api.ipify.org/**");
  });

  await special("public-ip-error-state", async () => {
    await page.route("https://api.ipify.org/**", route => route.fulfill({
      status: 502, contentType: "application/json", body: "{}"
    }));
    await openTool("my-ip-address");
    await page.getByRole("button", { name: "Show my IP" }).click();
    await page.getByText(/Could not retrieve your public IP/).waitFor({ state: "visible", timeout: 5000 });
    await page.unroute("https://api.ipify.org/**");
  });

  await special("text-to-speech-invokes-browser-engine", async () => {
    await openTool("text-to-speech");
    await page.locator("#toolbox textarea").first().fill("Speech integration test");
    await page.evaluate(() => {
      const synth = window.speechSynthesis;
      Object.defineProperty(synth, "speak", { configurable: true, value: utterance => {
        window.__utiloraSpokenText = utterance.text;
      }});
      Object.defineProperty(synth, "cancel", { configurable: true, value: () => {} });
    });
    await page.getByRole("button", { name: "Speak text" }).click();
    const spoken = await page.evaluate(() => window.__utiloraSpokenText || "");
    if (spoken !== "Speech integration test") throw new Error("Browser speech engine was not called with the entered text");
  });

  // Verify that the live third-party endpoints also work from the actual browser UI (including CORS).
  await special("currency-converter-live-browser-request", async () => {
    await page.unroute("https://api.frankfurter.dev/v2/rate/**");
    await openTool("currency-converter");
    await page.locator('#toolbox input[type="number"]').fill("2");
    await page.locator("#toolbox select").nth(0).selectOption("USD");
    await page.locator("#toolbox select").nth(1).selectOption("EUR");
    await page.getByText(/1 USD =/).waitFor({ state: "visible", timeout: 15000 });
    const panel = await page.locator("#toolbox").innerText();
    if (!/Rate date:/.test(panel) || !/USD/.test(panel) || !/EUR/.test(panel)) {
      throw new Error("Currency converter did not show a live browser-fetched rate");
    }
  });

  await special("public-ip-live-browser-request", async () => {
    await page.unroute("https://api.ipify.org/**");
    await openTool("my-ip-address");
    await page.getByRole("button", { name: "Show my IP" }).click();
    await page.getByText("Your public IP address", { exact: true }).waitFor({ state: "visible", timeout: 15000 });
    const value = await page.locator("#toolbox .break-all").innerText();
    if (!isIP(value.trim())) throw new Error("Browser IP lookup did not return a valid public IP address");
  });

  await special("qr-empty-input-validation", async () => {
    await openTool("qr-code-generator");
    await page.getByLabel("Website URL or text").fill("");
    await page.getByRole("button", { name: "Generate QR code" }).click();
    await page.getByText(/Enter a URL or text to encode/).waitFor({ state: "visible" });
    if (await page.locator('#toolbox img[alt="Generated QR code"]').count()) throw new Error("QR was generated for empty input");
  });

  await special("qr-overlength-validation", async () => {
    await openTool("qr-code-generator");
    await page.getByLabel("Website URL or text").fill("x".repeat(2501));
    await page.getByRole("button", { name: "Generate QR code" }).click();
    await page.getByText(/under 2,500 characters/).waitFor({ state: "visible" });
  });

  await special("wifi-empty-ssid-validation", async () => {
    await openTool("wi-fi-qr-code-generator");
    await page.getByRole("button", { name: "Generate Wi-Fi QR code" }).click();
    await page.getByText(/Enter your Wi-Fi network name/).waitFor({ state: "visible" });
  });

  await special("wifi-password-required-validation", async () => {
    await openTool("wi-fi-qr-code-generator");
    await page.getByLabel("Network name (SSID)").fill("Test-WiFi");
    await page.getByRole("button", { name: "Generate Wi-Fi QR code" }).click();
    await page.getByText(/Enter the Wi-Fi password or choose an open network/).waitFor({ state: "visible" });
  });

  await special("wifi-open-network-mode", async () => {
    await openTool("wi-fi-qr-code-generator");
    await page.getByLabel("Network name (SSID)").fill("Public-WiFi");
    await page.locator("#toolbox select").selectOption("nopass");
    await page.getByRole("button", { name: "Generate Wi-Fi QR code" }).click();
    await page.locator('#toolbox img[alt="Wi-Fi QR code"]').waitFor({ state: "visible", timeout: 10000 });
  });

  await special("image-tool-no-file-validation", async () => {
    await openTool("image-resizer");
    if (!await page.getByRole("button", { name: "Resize image" }).isDisabled()) throw new Error("Resize should be disabled without a file");
  });

  await special("pdf-tool-no-file-validation", async () => {
    await openTool("merge-pdf");
    if (!await page.getByRole("button", { name: "Merge PDFs" }).isDisabled()) throw new Error("Merge should be disabled without PDF files");
  });


  // Verify the actual SEO landing pages linked by all 100 directory cards.
  await special("all-100-tool-landing-pages", async () => {
    for (const tool of tools) {
      const response = await fetch(`${baseURL}/tools/${tool.slug}`, { signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw new Error(`${tool.slug} returned HTTP ${response.status}`);
      const html = await response.text();
      if (!html.includes(`<h1`) || !html.includes(tool.name) || !html.includes(`/?tool=${tool.slug}#toolbox`)) {
        throw new Error(`${tool.slug} landing page is missing its title or interactive-tool link`);
      }
    }
  });

  // Exercise the real third-party endpoints from the CI runner, not mocked responses.
  await special("live-frankfurter-service", async () => {
    let lastError;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await fetch("https://api.frankfurter.dev/v2/rate/usd/eur", { signal: AbortSignal.timeout(12000) });
        if (!response.ok) throw new Error(`Frankfurter HTTP ${response.status}`);
        const data = await response.json();
        if (data.base !== "USD" || data.quote !== "EUR" || typeof data.rate !== "number" || !Number.isFinite(data.rate) || data.rate <= 0) {
          throw new Error("Frankfurter returned an invalid USD/EUR rate payload");
        }
        return;
      } catch (error) { lastError = error; }
    }
    throw lastError || new Error("Frankfurter service unavailable");
  });

  await special("live-ipify-service", async () => {
    let lastError;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await fetch("https://api.ipify.org?format=json", { signal: AbortSignal.timeout(12000) });
        if (!response.ok) throw new Error(`ipify HTTP ${response.status}`);
        const data = await response.json();
        if (typeof data.ip !== "string" || isIP(data.ip) === 0) {
          throw new Error("ipify returned an invalid IP address: " + String(data.ip).slice(0, 80));
        }
      } catch (error) { lastError = error; }
      if (!lastError) return;
    }
    throw lastError || new Error("ipify service unavailable");
  });

  // Check every one of the 100 tool workspaces at a phone-sized viewport.
  await special("all-100-tools-mobile-responsive-layouts", async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const tool of tools) {
      await openTool(tool.slug);
      const heading = page.locator("#toolbox h2");
      if (!(await heading.isVisible())) throw new Error(`${tool.slug} heading is not visible on mobile`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
      if (overflow) throw new Error(`${tool.slug} causes horizontal page overflow on mobile`);
    }
    await page.setViewportSize({ width: 1280, height: 900 });
  });


  // Corrupt-file handling: invalid uploads must fail clearly, never produce fake outputs.
  await special("image-resizer-corrupt-file", async () => {
    await openTool("image-resizer");
    await page.locator('#toolbox input[type="file"]').setInputFiles({ name: "broken.jpg", mimeType: "image/jpeg", buffer: Buffer.from("not an image") });
    await page.locator('#toolbox input[type="number"]').first().fill("300");
    await page.getByRole("button", { name: "Resize image" }).click();
    await page.getByText(/This image format could not be opened/).waitFor({ state: "visible", timeout: 5000 });
  });

  await special("image-compressor-corrupt-file", async () => {
    await openTool("image-compressor");
    await page.locator('#toolbox input[type="file"]').setInputFiles({ name: "broken.png", mimeType: "image/png", buffer: Buffer.from("not an image") });
    await page.getByRole("button", { name: "Compress image" }).click();
    await page.getByText(/This image format could not be opened/).waitFor({ state: "visible", timeout: 5000 });
  });

  await special("image-format-corrupt-file", async () => {
    await openTool("image-format-converter");
    await page.locator('#toolbox input[type="file"]').setInputFiles({ name: "broken.webp", mimeType: "image/webp", buffer: Buffer.from("not an image") });
    await page.getByRole("button", { name: "Convert image" }).click();
    await page.getByText(/This image could not be opened/).waitFor({ state: "visible", timeout: 5000 });
  });

  await special("merge-pdf-corrupt-file", async () => {
    await openTool("merge-pdf");
    await page.locator('#toolbox input[type="file"]').setInputFiles([
      { name: "broken-one.pdf", mimeType: "application/pdf", buffer: Buffer.from("not a PDF") },
      { name: "broken-two.pdf", mimeType: "application/pdf", buffer: Buffer.from("not a PDF") }
    ]);
    await page.getByRole("button", { name: "Merge PDFs" }).click();
    await page.getByText(/Could not merge these PDFs/).waitFor({ state: "visible", timeout: 10000 });
    if (await page.getByText("Your PDF is ready").count()) throw new Error("Invalid files produced a merged PDF");
  });

  await special("split-pdf-corrupt-file", async () => {
    await openTool("split-pdf");
    await page.locator('#toolbox input[type="file"]').setInputFiles({ name: "broken.pdf", mimeType: "application/pdf", buffer: Buffer.from("not a PDF") });
    await page.getByRole("button", { name: "Extract pages" }).click();
    await page.getByText(/Failed to parse PDF|Invalid PDF|No PDF header|PDF document/i).waitFor({ state: "visible", timeout: 10000 });
  });

  await special("pdf-to-image-corrupt-file", async () => {
    await openTool("pdf-to-jpg");
    await page.locator('#toolbox input[type="file"]').setInputFiles({ name: "broken.pdf", mimeType: "application/pdf", buffer: Buffer.from("not a PDF") });
    await page.getByRole("button", { name: "Convert PDF to images" }).click();
    await page.getByText(/Failed to parse PDF|Invalid PDF|No PDF header|PDF document/i).waitFor({ state: "visible", timeout: 10000 });
  });

  await special("pdf-compressor-corrupt-file", async () => {
    await openTool("pdf-compressor");
    await page.locator('#toolbox input[type="file"]').setInputFiles({ name: "broken.pdf", mimeType: "application/pdf", buffer: Buffer.from("not a PDF") });
    await page.getByRole("button", { name: "Compress PDF" }).click();
    await page.getByText(/Failed to parse PDF|Invalid PDF|No PDF header|PDF document/i).waitFor({ state: "visible", timeout: 10000 });
  });


  // Invalid and boundary inputs for common calculators and developer utilities.
  await special("json-formatter-invalid-input", async () => {
    await openTool("json-formatter");
    await page.locator("#toolbox textarea").first().fill("{broken json");
    if (!/JSON|property|position|Unexpected|Expected/i.test(await resultText())) throw new Error("Malformed JSON was not rejected with a useful parser error");
  });

  await special("json-minifier-invalid-input", async () => {
    await openTool("json-minifier");
    await page.locator("#toolbox textarea").first().fill('{"broken":');
    if (!/JSON|property|position|Unexpected|Expected/i.test(await resultText())) throw new Error("Malformed JSON was not rejected with a useful parser error");
  });

  await special("scientific-calculator-zero-division", async () => {
    await openTool("scientific-calculator");
    await page.locator("#toolbox textarea").first().fill("1/0");
    if (!/Result is outside the supported numeric range/.test(await resultText())) throw new Error("Division by zero was not rejected with a useful calculation error");
  });

  await special("bmi-calculator-invalid-height", async () => {
    await openTool("bmi-calculator");
    await page.locator("#toolbox textarea").first().fill("0, 65");
    if (!/Enter height in cm/.test(await resultText())) throw new Error("Zero height was not rejected");
  });

  await special("age-calculator-future-date", async () => {
    await openTool("age-calculator");
    await page.locator("#toolbox textarea").first().fill("2099-01-01");
    if (!/valid past birth date/.test(await resultText())) throw new Error("Future birth date was not rejected");
  });

  await special("url-decoder-malformed-sequence", async () => {
    await openTool("url-encoder");
    await page.locator("#toolbox select").selectOption("Decode");
    await page.locator("#toolbox textarea").first().fill("%E0%A4");
    if (!/URI malformed|URIError|malformed URI/i.test(await resultText())) throw new Error("Malformed URL encoding was not rejected with a useful decode error");
  });

  await special("regex-nested-quantifier-protection", async () => {
    await openTool("regex-tester");
    await page.locator("#toolbox textarea").first().fill("/(a+)+/\n" + "a".repeat(30));
    if (!/Nested quantified groups are blocked/.test(await resultText())) throw new Error("Unsafe nested quantifier pattern was not blocked");
  });

  await special("ratio-calculator-zero-input", async () => {
    await openTool("ratio-simplifier");
    await page.locator("#toolbox textarea").first().fill("0, 10");
    if (!/positive whole numbers/.test(await resultText())) throw new Error("Zero ratio component was not rejected");
  });

  await special("date-difference-invalid-date", async () => {
    await openTool("date-difference-calculator");
    await page.locator("#toolbox textarea").first().fill("2026-02-30, 2026-03-01");
    if (!/Enter two dates/.test(await resultText())) throw new Error("Impossible calendar date was not rejected");
  });


  // Calculator and developer-tool invalid-input boundaries.
  const invalidCases = [
    ["percentage-calculator", "not-a-number, 100", /Enter percentage, total/],
    ["bmi-calculator", "0, 65", /Enter height in cm, weight in kg/],
    ["scientific-calculator", "sqrt(-1)", /Result is outside the supported numeric range/],
    ["scientific-calculator", "171!", /Factorial requires an integer from 0 to 170/],
    ["ipv4-address-validator", "999.1.1.1", /Invalid IPv4 address/],
    ["ipv6-address-validator", "not-an-ip", /Invalid IPv6 address/],
    ["ip-subnet-calculator", "192.168.1.1/33", /Invalid IPv4 address or CIDR prefix/],
    ["cron-expression-validator", "0 0 1 1 1 1", /Enter five valid cron fields/],
    ["business-days-calculator", "2026-02-30, 2026-03-01", /Enter two real calendar dates/],
    ["work-hours-calculator", "09:00, 10:00, 90", /Break cannot exceed elapsed work time/],
    ["countdown-calculator", "2000-01-01T00:00", /already passed/],
    ["time-zone-converter", "2026-01-01T12:00, Mars/Olympus", /Unknown time zone/]
  ];
  for (const [slug, input, expected] of invalidCases) {
    await special(`invalid-input-${slug}-${input.replace(/[^a-z0-9]+/gi,"-").toLowerCase()}`, async () => {
      await openTool(slug);
      await page.locator("#toolbox textarea").first().fill(input);
      const value = await resultText();
      if (!expected.test(value)) throw new Error(`Expected validation ${expected}, received: ${value}`);
    });
  }


  // Confirm every tool exposes keyboard-focusable controls and Tab can move focus.
  await special("all-100-tools-keyboard-navigation", async () => {
    for (const tool of tools) {
      await openTool(tool.slug);
      const controls = page.locator('#toolbox button:not([disabled]), #toolbox input:not([disabled]), #toolbox textarea:not([disabled]), #toolbox select:not([disabled]), #toolbox a[href]');
      if (await controls.count() === 0) throw new Error(`${tool.slug} has no keyboard-focusable control`);
      await controls.first().focus();
      const before = await page.evaluate(() => document.activeElement);
      await page.keyboard.press("Tab");
      const moved = await page.evaluate(previous => document.activeElement !== previous, before);
      if (!moved) throw new Error(`${tool.slug} does not advance focus with Tab`);
    }
  });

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
