import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

const siteUrl = "https://utilora-99y8.vercel.app";
const categories = {
  "text": {
    "name": "Text",
    "title": "Free Online Text Tools",
    "description": "Free text tools to count, clean, compare and transform words, lines and social captions.",
    "intro": "Use Utilora’s free text tools to prepare writing, clean copied content and inspect text quickly. These browser-based utilities help with everyday editing tasks such as checking word counts, changing capitalization, removing unwanted line breaks and extracting useful details from text.",
    "detail": "Choose a tool for the task at hand, review the result, and copy it into your document or workflow. For important submissions, always check the final text against the requirements of the platform or publisher.",
    "faqs": [
      [
        "Are these text tools free?",
        "Yes. Utilora’s text utilities are free to use and do not require an account."
      ],
      [
        "Is my text uploaded?",
        "Most text operations run in your browser. Avoid entering passwords, private customer information or other sensitive data into any online tool."
      ]
    ],
    "tools": [
      [
        "word-counter",
        "Word Counter"
      ],
      [
        "case-converter",
        "Case Converter"
      ],
      [
        "remove-line-breaks",
        "Remove Line Breaks"
      ],
      [
        "sort-lines",
        "Sort Lines"
      ],
      [
        "url-slug-generator",
        "URL Slug Generator"
      ],
      [
        "line-counter",
        "Line Counter"
      ],
      [
        "word-frequency-counter",
        "Word Frequency Counter"
      ],
      [
        "whitespace-cleaner",
        "Whitespace Cleaner"
      ],
      [
        "random-list-picker",
        "Random List Picker"
      ],
      [
        "url-extractor",
        "URL Extractor"
      ],
      [
        "hashtag-extractor",
        "Hashtag Extractor"
      ],
      [
        "line-difference-checker",
        "Line Difference Checker"
      ]
    ]
  },
  "developer": {
    "name": "Developer",
    "title": "Free Online Developer Tools",
    "description": "Free browser-based developer tools for JSON, URLs, encoding, validation, color and network utilities.",
    "intro": "Use Utilora’s developer tools for quick formatting, conversion and validation tasks. Work with JSON, URL components, Base64, binary and hexadecimal text, regular expressions, Unicode, IP addresses and other common development formats.",
    "detail": "These utilities are designed for quick checks and small tasks in a browser. A successful format or syntax check does not guarantee that data meets an application’s API schema or production requirements; test important results in the target environment.",
    "faqs": [
      [
        "Do I need to install developer software?",
        "No. Open a tool in a modern browser and paste or enter the sample you want to inspect."
      ],
      [
        "Can I paste API keys or private code?",
        "Do not paste secrets, access tokens, passwords or confidential source code into online tools."
      ]
    ],
    "tools": [
      [
        "json-formatter",
        "JSON Formatter"
      ],
      [
        "base64-encoder",
        "Base64 Encoder"
      ],
      [
        "url-encoder",
        "URL Encoder"
      ],
      [
        "binary-text-converter",
        "Binary Text Converter"
      ],
      [
        "hex-text-converter",
        "Hex Text Converter"
      ],
      [
        "json-minifier",
        "JSON Minifier"
      ],
      [
        "html-entity-decoder",
        "HTML Entity Decoder"
      ],
      [
        "xml-validator",
        "XML Validator"
      ],
      [
        "rgb-to-hex-converter",
        "RGB to HEX Converter"
      ],
      [
        "hex-to-rgb-converter",
        "HEX to RGB Converter"
      ],
      [
        "unix-timestamp-converter",
        "Unix Timestamp Converter"
      ],
      [
        "color-contrast-checker",
        "Color Contrast Checker"
      ],
      [
        "number-base-converter",
        "Number Base Converter"
      ],
      [
        "url-query-parser",
        "URL Query Parser"
      ],
      [
        "regex-tester",
        "Regex Tester"
      ],
      [
        "html-tag-stripper",
        "HTML Tag Stripper"
      ],
      [
        "unicode-inspector",
        "Unicode Inspector"
      ],
      [
        "binary-calculator",
        "Binary Calculator"
      ],
      [
        "ipv4-address-validator",
        "IPv4 Address Validator"
      ],
      [
        "ipv6-address-validator",
        "IPv6 Address Validator"
      ],
      [
        "mac-address-formatter",
        "MAC Address Formatter"
      ],
      [
        "ip-subnet-calculator",
        "IP Subnet Calculator"
      ],
      [
        "cron-expression-validator",
        "Cron Expression Validator"
      ]
    ]
  },
  "calculator": {
    "name": "Calculator",
    "title": "Free Online Calculators",
    "description": "Free online calculators for percentages, finance, dates, ratios, measurements and everyday maths.",
    "intro": "Use Utilora’s free online calculators to estimate percentages, discounts, loan payments, compound growth, dates, ratios and more. Enter the values requested by a calculator to get a quick result without installing an app or creating an account.",
    "detail": "Calculator results depend on the assumptions and values entered. Financial estimates may exclude lender fees, taxes or other charges, while date and percentage calculations may follow specific counting conventions. Review each tool’s notes before relying on a result.",
    "faqs": [
      [
        "Are the calculators free?",
        "Yes. Utilora calculators are free to use in a modern web browser."
      ],
      [
        "Are calculator results official financial or tax advice?",
        "No. Results are estimates for general information. Confirm important financial, tax, medical or legal calculations with the relevant official source or qualified professional."
      ]
    ],
    "tools": [
      [
        "percentage-calculator",
        "Percentage Calculator"
      ],
      [
        "bmi-calculator",
        "BMI Calculator"
      ],
      [
        "average-calculator",
        "Average Calculator"
      ],
      [
        "discount-calculator",
        "Discount Calculator"
      ],
      [
        "tip-calculator",
        "Tip Calculator"
      ],
      [
        "loan-payment-calculator",
        "Loan Payment Calculator"
      ],
      [
        "random-number-generator",
        "Random Number Generator"
      ],
      [
        "age-calculator",
        "Age Calculator"
      ],
      [
        "date-difference-calculator",
        "Date Difference Calculator"
      ],
      [
        "mortgage-calculator",
        "Mortgage Calculator"
      ],
      [
        "compound-interest-calculator",
        "Compound Interest Calculator"
      ],
      [
        "sales-tax-calculator",
        "Sales Tax Calculator"
      ],
      [
        "temperature-converter",
        "Temperature Converter"
      ],
      [
        "time-duration-calculator",
        "Time Duration Calculator"
      ],
      [
        "percentage-change-calculator",
        "Percentage Change Calculator"
      ],
      [
        "ratio-simplifier",
        "Ratio Simplifier"
      ],
      [
        "date-add-or-subtract-calculator",
        "Date Add or Subtract Calculator"
      ],
      [
        "weekday-finder",
        "Weekday Finder"
      ],
      [
        "gcd-and-lcm-calculator",
        "GCD and LCM Calculator"
      ],
      [
        "prime-number-checker",
        "Prime Number Checker"
      ],
      [
        "factorial-calculator",
        "Factorial Calculator"
      ],
      [
        "scientific-calculator",
        "Scientific Calculator"
      ]
    ]
  },
  "security": {
    "name": "Security",
    "title": "Free Online Security Utilities",
    "description": "Free browser-based password and identifier generators for everyday development and account workflows.",
    "intro": "Use Utilora’s security utilities to generate random passwords and unique identifiers for testing and everyday workflows. The tools are designed to run in your browser and make common generation tasks quick and straightforward.",
    "detail": "A generated password is only useful when it is unique, stored safely and protected from phishing or device compromise. Use a trusted password manager, enable multi-factor authentication where available, and never reuse generated credentials across accounts.",
    "faqs": [
      [
        "Should I reuse a generated password?",
        "No. Use a different strong password for every account and store it in a trusted password manager."
      ],
      [
        "Are generated identifiers the same as passwords?",
        "No. UUIDs are identifiers, not authentication secrets. Do not use a UUID as a substitute for a secure credential."
      ]
    ],
    "tools": [
      [
        "password-generator",
        "Password Generator"
      ],
      [
        "uuid-generator",
        "UUID Generator"
      ]
    ]
  },
  "everyday": {
    "name": "Everyday",
    "title": "Free Online Everyday Tools",
    "description": "Free everyday tools for PDFs, images, QR codes, conversions, time, currency and practical tasks.",
    "intro": "Use Utilora’s everyday tools for common tasks involving documents, images, QR codes, time, units, currency and planning. These utilities bring practical browser-based helpers together in one place, with no account required for basic use.",
    "detail": "Some tools process files locally in your browser, while others may contact a third-party service for a specific lookup such as exchange rates or your public IP address. Check the privacy note shown on each tool before using it with sensitive information.",
    "faqs": [
      [
        "Do everyday tools require an account?",
        "No account is required to use Utilora’s free everyday utilities."
      ],
      [
        "Are files uploaded to Utilora?",
        "Many file tools process data locally in your browser. Check the individual tool’s privacy note, especially for services that need an external lookup."
      ]
    ],
    "tools": [
      [
        "typing-speed-test",
        "Typing Speed Test"
      ],
      [
        "wi-fi-qr-code-generator",
        "Wi-Fi QR Code Generator"
      ],
      [
        "qr-code-generator",
        "QR Code Generator"
      ],
      [
        "image-compressor",
        "Image Compressor"
      ],
      [
        "online-stopwatch",
        "Online Stopwatch"
      ],
      [
        "image-resizer",
        "Image Resizer"
      ],
      [
        "text-to-speech",
        "Text to Speech"
      ],
      [
        "online-timer",
        "Online Timer"
      ],
      [
        "merge-pdf",
        "Merge PDF"
      ],
      [
        "split-pdf",
        "Split PDF"
      ],
      [
        "jpg-to-pdf",
        "JPG to PDF"
      ],
      [
        "image-format-converter",
        "Image Format Converter"
      ],
      [
        "my-ip-address",
        "My IP Address"
      ],
      [
        "length-converter",
        "Length Converter"
      ],
      [
        "weight-converter",
        "Weight Converter"
      ],
      [
        "volume-converter",
        "Volume Converter"
      ],
      [
        "area-converter",
        "Area Converter"
      ],
      [
        "speed-converter",
        "Speed Converter"
      ],
      [
        "data-storage-converter",
        "Data Storage Converter"
      ],
      [
        "time-zone-converter",
        "Time Zone Converter"
      ],
      [
        "world-clock",
        "World Clock"
      ],
      [
        "countdown-calculator",
        "Countdown Calculator"
      ],
      [
        "work-hours-calculator",
        "Work Hours Calculator"
      ],
      [
        "business-days-calculator",
        "Business Days Calculator"
      ],
      [
        "week-number-calculator",
        "Week Number Calculator"
      ],
      [
        "fuel-cost-calculator",
        "Fuel Cost Calculator"
      ],
      [
        "electricity-cost-calculator",
        "Electricity Cost Calculator"
      ],
      [
        "split-bill-calculator",
        "Split Bill Calculator"
      ],
      [
        "unit-price-calculator",
        "Unit Price Calculator"
      ],
      [
        "currency-converter",
        "Currency Converter"
      ],
      [
        "markup-calculator",
        "Markup Calculator"
      ],
      [
        "profit-margin-calculator",
        "Profit Margin Calculator"
      ],
      [
        "break-even-calculator",
        "Break-even Calculator"
      ],
      [
        "gst-calculator",
        "GST Calculator"
      ],
      [
        "vat-calculator",
        "VAT Calculator"
      ],
      [
        "number-to-words-converter",
        "Number to Words Converter"
      ],
      [
        "pdf-compressor",
        "PDF Compressor"
      ],
      [
        "pdf-to-jpg",
        "PDF to JPG"
      ],
      [
        "random-team-generator",
        "Random Team Generator"
      ],
      [
        "coin-flip",
        "Coin Flip"
      ],
      [
        "dice-roller",
        "Dice Roller"
      ]
    ]
  }
} as const;

type CategorySlug = keyof typeof categories;

export function generateStaticParams() {
  return Object.keys(categories).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  if (!(slug in categories)) return { title: "Category not found | Utilora", robots: { index: false, follow: false } };
  const category = categories[slug as CategorySlug];
  return {
    title: category.title,
    description: category.description,
    alternates: { canonical: "/categories/" + slug },
    openGraph: { title: category.title + " | Utilora", description: category.description, type: "website" },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(slug in categories)) notFound();
  const category = categories[slug as CategorySlug];
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: category.title,
    description: category.description,
    url: siteUrl + "/categories/" + slug,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: category.tools.length,
      itemListElement: category.tools.map(([toolSlug, name], index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        url: siteUrl + "/tools/" + toolSlug,
      })),
    },
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: category.name + " Tools", item: siteUrl + "/categories/" + slug },
    ],
  };

  return (
    <main id="main-content" tabIndex={-1} className="shell max-w-5xl py-10 md:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        <Link href="/" className="font-semibold text-green-700 hover:underline">Home</Link>
        <span aria-hidden="true" className="mx-2">/</span>
        <span aria-current="page">{category.name} tools</span>
      </nav>
      <header className="mt-8 max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[.16em] text-green-700">Utilora tool collection</p>
        <h1 className="font-display mt-2 text-4xl font-bold tracking-tight md:text-5xl">{category.title}</h1>
        <p className="mt-4 text-base leading-8 text-slate-600">{category.description}</p>
        <p className="mt-4 leading-7 text-slate-600">{category.intro}</p>
        <p className="mt-3 leading-7 text-slate-600">{category.detail}</p>
      </header>
      <section className="mt-10" aria-labelledby="category-tools-heading">
        <h2 id="category-tools-heading" className="font-display text-2xl font-bold">Browse {category.name.toLowerCase()} tools</h2>
        <p className="mt-2 text-slate-600">Choose a tool to see its instructions, examples and practical notes.</p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {category.tools.map(([toolSlug, name]) => (
            <li key={toolSlug} className="rounded-xl border border-slate-200 p-4">
              <Link href={"/tools/" + toolSlug} className="font-semibold text-green-700 hover:underline">{name}</Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-12 max-w-3xl">
        <h2 className="font-display text-2xl font-bold">Frequently asked questions</h2>
        {category.faqs.map(([question, answer]) => (
          <div key={question}>
            <h3 className="mt-6 font-bold">{question}</h3>
            <p className="mt-2 leading-7 text-slate-600">{answer}</p>
          </div>
        ))}
      </section>
      <p className="mt-12 border-t border-slate-200 pt-6 text-sm leading-6 text-slate-500">Utilora provides free online tools for everyday digital tasks. Created by Ritesh Editz.</p>
    </main>
  );
}
