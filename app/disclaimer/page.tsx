import Link from "next/link";
export const metadata = {
  title: "Disclaimer",
  description: "Understand the limitations of Utilora's online tools, including calculator estimates, informational results and third-party services.",
  alternates: { canonical: "/disclaimer" },
};
export default function Disclaimer(){return <main className="shell py-16 max-w-3xl"><Link href="/" className="text-sm text-green-700">← Back to Utilora</Link><h1 className="font-display text-4xl font-bold mt-6">Disclaimer</h1><p className="mt-5 leading-7 text-slate-600">Utilora provides general-purpose online utilities. Results are provided for convenience and should be checked before being used for important decisions.</p><p className="mt-4 leading-7 text-slate-600">Calculator outputs are estimates and are not financial, medical, legal or other professional advice. The BMI tool is a basic screening calculation and is not a diagnosis.</p><p className="mt-4 leading-7 text-slate-600">We may link to third-party websites and services. Utilora does not control and is not responsible for their availability, accuracy or policies.</p></main>}