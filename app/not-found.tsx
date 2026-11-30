import Link from "next/link";

export const metadata = {
  title: "Page not found | Utilora",
  description: "The page you requested could not be found. Explore Utilora's free online tools.",
};

export default function NotFound() {
  return (
    <main className="shell flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-sm font-bold uppercase tracking-[.2em] text-green-700">404 · Page not found</p>
      <h1 className="font-display mt-4 text-4xl font-bold tracking-tight text-slate-950 md:text-5xl">
        This tool is off the map.
      </h1>
      <p className="mt-4 max-w-lg text-base leading-7 text-slate-600">
        The link may be outdated or the page may have moved. Browse the UTILORA toolkit to find what you need.
      </p>
      <Link href="/" className="primary mt-8 inline-flex items-center justify-center">
        Explore all 100 tools
      </Link>
    </main>
  );
}
