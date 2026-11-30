import Link from "next/link";
import { LogoMark } from "@/components/logo";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center py-20 text-center">
      <LogoMark size={64} />
      <h1 className="mt-6 text-3xl font-bold">We couldn&apos;t find that page</h1>
      <p className="mt-2 max-w-md text-muted">The job may have been filled or the link may be wrong.</p>
      <div className="mt-6 flex gap-2">
        <Link href="/jobs" className="btn btn-primary">Browse jobs</Link>
        <Link href="/" className="btn btn-outline">Go home</Link>
      </div>
    </div>
  );
}
