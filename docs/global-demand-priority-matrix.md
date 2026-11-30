# UTILORA Global Demand Priority Matrix — 29 November 2026

## How to read this matrix

Search volumes below are third-party monthly estimates from Toolseq's public catalogue, not verified Google Keyword Planner figures. Treat them as directional demand signals only; country, language, intent, and seasonality change the real opportunity. Source: https://toolseq.com/k

"Existing" means the current catalogue already has a relevant working utility. "Implemented in draft" means the feature exists on the unmerged audit branch and has not been deployed. "Gap" means it still needs a real implementation before it is counted as complete.

## Highest-priority query coverage

| Search intent | Estimated monthly searches | Current coverage | Decision |
|---|---:|---|---|
| QR Code Generator | ~50.0M | Implemented in draft | Keep; local PNG download |
| Password Generator | ~20.0M | Existing | Keep; review length/options and security UX |
| Compress PDF | ~7.5M | Gap | Highest remaining priority; do not label PDF re-save as compression unless size reduction is real |
| Merge PDF | ~6.8M | Implemented in draft | Keep; browser-only merge |
| JPG to PDF | ~6.2M | Implemented in draft | Keep; supports JPG and PNG |
| Currency Converter | ~5.9M | Implemented in draft | Keep; reference-rate caveat and provider attribution |
| Remove Background | ~5.4M | Gap | Evaluate client-side model/WASM vs cost/privacy; no fake placeholder |
| Text to Speech | ~5.0M | Implemented in draft | Keep; browser voice availability varies |
| Scientific Calculator | ~5.0M | Implemented in draft | Keep; radians and supported functions documented |
| PDF to Word | ~4.9M | Gap | High priority; must preserve layout enough to be useful |
| PDF to JPG | ~4.5M | Implemented in draft | PDF.js renders selected pages locally to separate JPG/PNG downloads; limited to 20 MB and 20 pages |
| Online Timer | ~4.5M | Implemented in draft | Keep |
| Word Counter | ~4.4M | Existing | Keep |
| Word to PDF | ~4.1M | Gap | High priority; avoid pretending HTML print output is a faithful DOCX converter |
| Income Tax Calculator | ~4.0M | Gap | Add only with country-specific tax year/rules; localize or avoid false global claims |
| Image Compressor | ~3.8M | Implemented in draft | Keep; local Canvas conversion |
| BMI Calculator | ~3.7M | Existing | Keep; clear informational caveat |
| Tax Calculator | ~3.5M | Partial | Sales Tax, GST and VAT exist; country-specific tax calculators still need jurisdiction labels |
| Mortgage Calculator | ~3.4M | Implemented in draft | Dedicated mortgage estimate includes principal and interest, property tax and home insurance; excludes HOA, PMI, closing costs and rate changes |
| Percentage Calculator | ~3.3M | Existing | Keep |
| Split PDF | ~3.2M | Implemented in draft | Keep; selected-page extraction |
| My IP Address | ~3.0M | Implemented in draft | Keep; disclose third-party ipify lookup |
| Resize Image | ~2.9M | Implemented in draft | Keep; aspect ratio and pixel limits |
| JSON Formatter | ~2.7M | Existing | Keep |
| Age Calculator | ~2.6M | Existing | Keep |
| Unit Converter | ~2.5M | Existing | Keep; covers length, weight, volume, area, speed and storage |
| Character Counter | ~2.5M | Existing coverage | Word Counter already includes character counts; avoid duplicate page unless UX is meaningfully distinct |
| Celsius to Fahrenheit | ~2.5M | Existing | Temperature Converter covers it |
| Online Stopwatch | ~2.4M | Implemented in draft | Keep |
| HEIC to JPG | ~2.1M | Gap | Browser decode support varies; investigate safe client-side conversion and clear unsupported-device behavior |
| Loan Calculator | ~2.1M | Existing | Loan Payment Calculator covers the basic intent |
| Excel to PDF | ~2.1M | Gap | Add only with reliable spreadsheet parsing and layout handling |
| Typing Test | ~1.8M | Implemented in draft | Keep |
| GST Calculator | ~1.7M | Existing | Keep with India-specific label |
| PNG to JPG | ~1.6M | Existing coverage | Image Format Converter covers it; add dedicated intent page if search data validates it |
| Barcode Generator | ~1.5M | Gap | Good next low-cost addition using a real barcode encoder |
| Tip Calculator | ~1.5M | Existing | Keep |
| Image to Text / OCR | ~1.5M | Gap | Evaluate WASM OCR bundle size and device performance |

## Next build order

1. **PDF compression** — only after a genuine compression path is chosen and file-size reduction is measured; re-saving a PDF is not enough.
2. **PDF to JPG / PDF to PNG** — browser rendering, page selection, and memory limits.
3. **PDF to Word / Word to PDF** — validate real document fidelity before publishing.
4. **Barcode Generator** — use a real encoder and downloadable SVG/PNG.
5. **HEIC to JPG** — confirm support on major mobile browsers; provide a clear unsupported-format message.
6. **Image to Text (OCR)** — benchmark WASM/model size and performance on mobile.
7. **Country-specific tax tools** — prioritize by Search Console country data; never claim one tax calculator works globally.

## Quality gates

- Do not count a tool because a card, URL, or SEO page exists.
- Each tool needs a real end-to-end operation, invalid-input handling, mobile usability, and a tested production build.
- Every file tool must state file types, size/page limits, local vs server processing, and produce a real downloadable result.
- Every external API must be named and its privacy/data behavior disclosed.
- Every SEO page needs a distinct intent, accurate instructions, examples, and no fabricated FAQ or privacy claims.
- Keep exactly 100 tools; replace weaker overlapping utilities only when the replacement is implemented and tested.
- This branch is a draft only. Do not merge or deploy until the owner approves.
