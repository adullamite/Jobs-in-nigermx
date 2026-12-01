"use client";

import Link from "next/link";
import { LogoMark } from "@/components/logo";

// If a page fails while loading, show this instead of leaving the loader up.
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <LogoMark size={56} />
      <h1 className="mt-5 text-2xl font-bold">Something went wrong loading this page</h1>
      <p className="mt-2 max-w-md text-muted">Check your connection and try again.</p>
      <div className="mt-6 flex gap-2">
        <button onClick={reset} className="btn btn-primary">Try again</button>
        <Link href="/" className="btn btn-outline">Go home</Link>
      </div>
    </div>
  );
}
