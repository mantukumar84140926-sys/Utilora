import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = {
  title: "Contact Utilora",
  description: "Contact Utilora with feedback, bug reports or suggestions for useful online tools. Find out how to report a problem.",
  alternates: { canonical: "/contact" },
  openGraph: { type: "website", url: "/contact", title: "Contact Utilora | Utilora", description: "Contact Utilora with feedback, bug reports or suggestions for useful online tools." },
  twitter: { card: "summary_large_image", title: "Contact Utilora | Utilora", description: "Contact Utilora with feedback, bug reports or suggestions for useful online tools." },
};
export default function Contact(){return <main className="shell py-16 max-w-3xl"><Link href="/" className="text-sm text-green-700">← Back to Utilora</Link><h1 className="font-display text-4xl font-bold mt-6">Contact</h1><p className="mt-5 leading-8 text-slate-600">We welcome feedback, bug reports and suggestions for useful tools. Please include the tool name, what you expected to happen and the steps to reproduce a problem.</p><p className="mt-5 text-slate-600">You can contact the project maintainers through the <a className="text-green-700 underline" href="https://github.com/mantukumar84140926-sys/Utilora/issues" target="_blank" rel="noreferrer">GitHub issue tracker</a>.</p></main>}