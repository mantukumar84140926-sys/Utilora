import type { MetadataRoute } from "next";

const base = "https://utilora-99y8.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/disclaimer",
    "/categories/text",
    "/categories/developer",
    "/categories/calculator",
    "/categories/security",
    "/categories/everyday",
  ];

  const toolSlugs = ["word-counter","case-converter","remove-line-breaks","json-formatter","base64-encoder","url-encoder","percentage-calculator","bmi-calculator","password-generator","typing-speed-test","wi-fi-qr-code-generator","sort-lines","url-slug-generator","qr-code-generator","binary-text-converter","hex-text-converter","average-calculator","discount-calculator","tip-calculator","loan-payment-calculator","random-number-generator","age-calculator","date-difference-calculator","line-counter","word-frequency-counter","whitespace-cleaner","json-minifier","html-entity-decoder","xml-validator","mortgage-calculator","compound-interest-calculator","sales-tax-calculator","uuid-generator","image-compressor","online-stopwatch","image-resizer","text-to-speech","rgb-to-hex-converter","hex-to-rgb-converter","temperature-converter","unix-timestamp-converter","time-duration-calculator","percentage-change-calculator","ratio-simplifier","color-contrast-checker","random-list-picker","date-add-or-subtract-calculator","weekday-finder","online-timer","number-base-converter","gcd-and-lcm-calculator","prime-number-checker","factorial-calculator","scientific-calculator","merge-pdf","split-pdf","url-query-parser","regex-tester","jpg-to-pdf","url-extractor","hashtag-extractor","image-format-converter","html-tag-stripper","unicode-inspector","line-difference-checker","my-ip-address", "length-converter","weight-converter","volume-converter","area-converter","speed-converter","data-storage-converter","time-zone-converter","world-clock","countdown-calculator","work-hours-calculator","business-days-calculator","week-number-calculator","fuel-cost-calculator","electricity-cost-calculator","split-bill-calculator","unit-price-calculator","currency-converter","markup-calculator","profit-margin-calculator","break-even-calculator","gst-calculator","vat-calculator","number-to-words-converter","pdf-compressor","pdf-to-jpg","binary-calculator","ipv4-address-validator","ipv6-address-validator","mac-address-formatter","ip-subnet-calculator","cron-expression-validator","random-team-generator","coin-flip","dice-roller"];
  const allPaths = [...paths, ...toolSlugs.map((slug) => "/tools/" + slug)];
  return allPaths.map((path) => ({
    url: base + path,
    changeFrequency: path ? "monthly" : "weekly",
    priority: path ? 0.5 : 1,
  }));
}
