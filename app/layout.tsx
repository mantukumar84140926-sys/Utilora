import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

const siteUrl = "https://utilora-99y8.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: { icon: "/icon.svg", shortcut: "/icon.svg" },
  title: {
    default: "Utilora — Free Online Tools That Just Work",
    template: "%s | Utilora",
  },
  description:
    "Free, easy-to-use online tools for text, developers, calculations and everyday tasks. Fast browser-based utilities with no sign-up required.",
  applicationName: "Utilora",
  keywords: [
    "free online tools",
    "text tools",
    "word counter",
    "JSON formatter",
    "Base64 encoder",
    "URL encoder",
    "percentage calculator",
    "password generator",
    "online utilities",
  ],
  verification: {
    google: "4XhN_hykA2OUBKimMm8KYlwM-MkiY-Bxc_dWU4c-uKU",
  },
  other: {
    monetag: "d29feb3973569bd00b97e61e60ad7e58",
  },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Utilora",
    title: "Utilora — Free Online Tools",
    description: "Simple, useful online tools. Free for everyone.",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "Utilora — Free Online Tools",
    description: "Simple, useful online tools.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <Script
          id="monetag-vignette-12391821"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: "(function(s){s.dataset.zone='12391821',s.src='https://n6wxm.com/vignette.min.js'})([document.documentElement, document.body].filter(Boolean).pop().appendChild(document.createElement('script')))"
          }}
        />
        <Script
          id="monetag-push-notifications-12392046"
          src="https://5gvci.com/act/files/tag.min.js?z=12392046"
          strategy="afterInteractive"
          data-cfasync="false"
        />
        <Script
          id="monetag-inpage-push-12392042"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: "(function(s){s.dataset.zone='12392042',s.src='https://nap5k.com/tag.min.js'})([document.documentElement, document.body].filter(Boolean).pop().appendChild(document.createElement('script')))"
          }}
        />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": siteUrl + "#organization",
                  name: "Utilora",
                  url: siteUrl,
                },
                {
                  "@type": "WebSite",
                  "@id": siteUrl + "#website",
                  name: "Utilora",
                  url: siteUrl,
                  description: "Free online tools for everyday tasks, calculations, text, images and documents.",
                  inLanguage: "en",
                  publisher: { "@id": siteUrl + "#organization" },
                },
              ],
            }),
          }}
        />
        {children}
      </body>
    </html>
  );
}
