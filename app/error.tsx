"use client";

import Link from "next/link";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="shell flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-sm font-bold uppercase tracking-[.2em] text-amber-700">Something went wrong</p>
      <h1 className="font-display mt-4 text-4xl font-bold tracking-tight text-slate-950 md:text-5xl">
        Let’s try that again.
      </h1>
      <p className="mt-4 max-w-lg text-base leading-7 text-slate-600">
        This page hit an unexpected error. Your files are processed in your browser by supported tools, so you can safely retry or return to the toolkit.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => reset()} className="primary">
          Try again
        </button>
        <Link href="/" className="rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 hover:border-green-600">
          Back to Utilora
        </Link>
      </div>
    </main>
  );
}
