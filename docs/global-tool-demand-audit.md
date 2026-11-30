# UTILORA: Global tool-demand audit (November 2026)

## Decision

The existing 100-tool catalogue is not yet a strong global-demand catalogue. It over-weights narrow text transformations and developer utilities, and it misses several major search-intent clusters: PDF workflows, image conversion, QR codes, password generation, timers, and common file conversions.

Do not deploy this audit branch. It is a planning and quality gate only.

## Evidence and limitations

- Toolseq's public keyword catalogue (accessed 29 November 2026) estimates monthly searches for broad utility queries: QR Code Generator ~50M, Password Generator ~20M, Compress PDF ~7.5M, Merge PDF ~6.8M, JPG to PDF ~6.2M, Currency Converter ~5.9M, Text to Speech ~5.0M, Online Timer ~4.5M, Word Counter ~4.4M, Word to PDF ~4.1M, Compress Image ~3.8M, Online Stopwatch ~2.4M, and Typing Test ~1.8M. These are third-party estimates, not verified Google Keyword Planner figures. Source: https://toolseq.com/k. Currency API documentation: https://frankfurter.dev/.
- A 2026 report describing 35,235 sessions and 70,830 pageviews across 143 countries found PDF operations were 36.2% of tool page views and image operations 32.9%; image compression, PDF compression, and image resizing were the most-used individual tasks in its sample. This is one site's dataset, not a universal market share.
- Search demand varies by country, language, season, and keyword. Before SEO prioritization, validate target-country demand with Search Console/Keyword Planner data where available.

## Current catalogue diagnosis

The current 100 includes many overlapping low-intent variants: separate sentence/paragraph/line/character counters; multiple text reversal/duplicate/whitespace/list operations; several number theory calculators; multiple date utilities; and several developer-only validators. These are useful niche utilities, but too many occupy the catalogue relative to missing mainstream file and image tasks.

## Priority additions to evaluate

### Implemented on the audit branch\n- **Mortgage Calculator** replaces Simple Interest Calculator. It estimates monthly principal and interest with optional annual property tax and home insurance, total monthly payment and total interest; it clearly excludes HOA fees, mortgage insurance, closing costs and rate changes.
- **PDF to JPG** replaces Morse Code to Text. PDF.js renders selected pages locally as separate JPG or PNG downloads, with 20 MB, 20-page and per-page pixel limits.
- **PDF Compressor** replaces Text to Morse Code. It rasterizes pages to JPEG locally, warns that selectable/searchable text and vector detail are lost, and only reports success when the output is smaller.
- **Text to Speech** replaces Character Frequency Counter in the 100-tool catalogue. It uses the browser's built-in Speech Synthesis API, provides Speak and Stop controls, and does not upload the text. Available voices depend on the user's operating system/browser.
- **Online Timer** replaces Days in Month Calculator. It provides a browser-side countdown with Start, Pause, and Reset controls, accepts durations from 1 to 86,400 seconds, and needs no backend.
- **Online Stopwatch** replaces Paragraph Counter. It tracks elapsed time in the browser with Start, Pause, and Reset controls and requires no backend.
- **Image Compressor** replaces Sentence Counter. It uses the Canvas API to compress JPG, PNG and WebP images to WebP locally in the browser, with a quality control, 20 MB upload-size limit, 40-megapixel guard and downloadable result; no image upload to a server.
- **Image Resizer** replaces Duplicate Word Remover. It uses the Canvas API to resize JPG, PNG and WebP images locally, preserves aspect ratio, validates target dimensions and output size, and offers a downloadable result; no image upload to a server.
- **Scientific Calculator** replaces Roman Numeral Converter. It evaluates expressions locally with arithmetic, powers, roots, trigonometry, logarithms, factorials and parentheses; trigonometric functions use radians.
- **Currency Converter** replaces Sales Commission Calculator. It fetches a selected currency pair from the free Frankfurter v2 reference-rate API (no key), converts the entered amount locally, and displays the rate date. Rates are reference values, not live trading or cash-exchange quotes.
- **My IP Address** replaces CSV Column Extractor. It retrieves the visitor's public IP from ipify only after the visitor clicks the lookup button; the page discloses that ipify necessarily sees the IP address.
- **Typing Speed Test** replaces Text Reverser. It runs a 60-second in-browser typing test and calculates words per minute and character accuracy locally.
- **QR Code Generator** replaces HTML Entity Encoder. It uses the `qrcode` package to generate downloadable PNG QR codes locally in the browser, with size and error-correction controls; no QR content is sent to a third party.
- **Wi-Fi QR Code Generator** replaces Remove Duplicate Lines. It encodes SSID, security type, password and hidden-network setting into a standard Wi-Fi QR code locally; it warns users to share the code only with trusted people.
- **Merge PDF** replaces CSV to JSON Converter, and **Split PDF** replaces JSON to CSV Converter. Both use `pdf-lib` to process PDF files locally, enforce file-size/count limits, and provide downloadable output without uploading documents.
- **JPG to PDF** replaces Email Extractor. It embeds multiple JPG or PNG images into A4 PDF pages with `pdf-lib`, preserving aspect ratio and enforcing file-count and size limits; processing stays in the browser.
- **Image Format Converter** replaces Markdown Link Extractor. It converts JPG, PNG and WebP with the Canvas API, provides quality control for lossy formats, and downloads the result locally with file and pixel limits.

### Tier 1: broad global intent
1. QR Code Generator
2. Compress PDF
3. Merge PDF
4. JPG to PDF
5. PDF to Word
6. PDF to JPG
7. Word to PDF
8. Split PDF
9. Image Resizer
10. PNG to JPG
12. JPG to PNG
13. HEIC to JPG
14. Remove Image Background
15. Image to PDF
16. Excel to PDF
17. PPT to PDF
18. WebP to JPG

### Tier 2: strong supporting intent
26. Barcode Generator
27. Password Strength Checker
28. Random Password Generator (retain current Password Generator if it supports options)
30. Character Counter (retain only if distinct from Word Counter)
31. PDF Page Extractor
32. Rotate PDF
33. Crop Image
34. Image Format Converter
35. JPG to WebP
36. PNG to WebP
37. Inches to CM
38. KG to LBS
39. Miles to KM
40. Time Zone Converter (retain)
41. Tip Calculator (retain)
42. Discount Calculator (retain)
43. GST Calculator (retain for India; localize tax language)
44. Salary to Hourly Calculator
45. Invoice Generator
46. Random Name Picker
47. Color Picker
48. JSON Validator (merge with JSON Formatter if same feature)
49. HTML Formatter (merge with code formatter only if real feature)
50. URL Shortener (only if backed by a reliable service and abuse controls)

## Candidate consolidation / replacement pool

Do not delete tools solely because a keyword estimate is lower. First consolidate overlapping tools and keep a balanced mix. Candidates to merge or replace when a genuinely working replacement is ready:
- Sentence Counter, Paragraph Counter, Line Counter, Character Frequency Counter → consolidate into a comprehensive Text Analyzer; keep Word Counter as its own landing page.
- Text Reverser, Duplicate Word Remover, Remove Duplicate Lines, Sort Lines, Whitespace Cleaner → retain only the most useful distinct list/text cleaners.
- Average Calculator, Factorial Calculator, Prime Number Checker, GCD/LCM, Roman Numeral Converter → reduce niche math utilities to leave room for mainstream scientific calculator and finance tools.
- IPv4/IPv6 validators, MAC formatter, Cron validator, binary/hex text tools → keep a smaller developer section rather than letting it dominate the global catalogue.
- Several date helpers overlap; keep Age Calculator, Date Difference, Countdown, and Time Zone Converter, then use remaining slots for higher-demand tasks.

## Functional and privacy gate

A tool is not counted as complete merely because its card and SEO page exist. Each must:
- perform the advertised operation end-to-end with valid and invalid input handling;
- work on mobile and keyboard;
- avoid fake/demo output and broken download buttons;
- explain file limits and whether processing is local or uploaded;
- avoid claiming local/private processing if data is sent to a server;
- have a unique, useful page title, description, examples, and instructions;
- be tested in production build before merge.

PDF/image tasks require actual file-processing implementations and tests. Do not publish placeholder cards for them. For file handling, prefer client-side processing where feasible to protect privacy and keep infrastructure costs low.

## Next implementation sequence

1. Complete a feature-by-feature audit of all existing 100 tools and map each to its actual handler.
2. Select the final 100 using demand, distinctness, global applicability, implementation feasibility, and SEO intent.
3. Implement high-demand PDF/image/QR tools with suitable client-side libraries and update the lockfile.
4. Add dedicated tool pages, metadata, examples, sitemap entries, and internal links.
5. Run typecheck, lint, production build, and manual functional tests.
6. Only after approval, merge and deploy. Deployment is currently paused by the owner.
