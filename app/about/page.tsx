import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = {
  title: "About Utilora",
  description: "Learn about Utilora's mission to make practical, fast and accessible free online tools for everyday digital tasks.",
  alternates: { canonical: "/about" },
  openGraph: { type: "website", url: "/about", title: "About Utilora | Utilora", description: "Learn about Utilora's mission to make practical, fast and accessible free online tools for everyday digital tasks." },
  twitter: { card: "summary_large_image", title: "About Utilora | Utilora", description: "Learn about Utilora's free online tools and approach." },
};
export default function About(){return <main className="shell py-16 max-w-3xl"><Link href="/" className="text-sm text-green-700">← Back to Utilora</Link><h1 className="font-display text-4xl font-bold mt-6">About Utilora</h1><p className="mt-5 leading-8 text-slate-600">Utilora is a growing collection of practical online utilities designed to make everyday digital tasks simpler. Our goal is to make tools that are clear, fast, accessible and free to use.</p><h2 className="font-display text-2xl font-bold mt-9">Our approach</h2><ul className="list-disc pl-6 mt-3 space-y-2 text-slate-600"><li>We publish tools when they are ready to work.</li><li>We prefer local, in-browser processing when practical.</li><li>We aim for transparent instructions and useful results.</li></ul></main>}