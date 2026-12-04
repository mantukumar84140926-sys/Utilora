import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

const siteUrl = "https://utilora-99y8.vercel.app";
const gaMeasurementId = "G-29T0HJ4D16";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: { icon: "/icon.svg", shortcut: "/icon.svg" },
  title: {
    default: "Free Online Tools for PDF, Images, Text & Calculators | Utilora",
    template: "%s | Utilora",
  },
  description:
    "Use free online tools to create QR codes, compress PDFs and images, count words, format JSON, convert currencies and calculate. No sign-up required.",
  applicationName: "Utilora",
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
    title: "Free Online Tools for PDF, Images, Text & Calculators | Utilora",
    description: "Create QR codes, compress PDFs and images, count words, format JSON and convert currencies with free online tools. No sign-up required.",
    locale: "en_US",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Utilora free online tools" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/opengraph-image"],
    title: "Free Online Tools for PDF, Images, Text & Calculators | Utilora",
    description: "Simple, useful online tools.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
          strategy="afterInteractive"
        />
        <Script
          id="google-analytics-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){window.dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaMeasurementId}');
            `,
          }}
        />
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
        <a href="#main-content" className="skip-link">Skip to content</a>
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
                  logo: {
                    "@type": "ImageObject",
                    url: siteUrl + "/logo.svg",
                  },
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
