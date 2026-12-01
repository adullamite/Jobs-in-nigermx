"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { LogoMark } from "@/components/logo";

const subscribe = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
};

// If a page fails while loading, explain what happened and how to recover,
// instead of leaving a loader or a blank screen.
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <LogoMark size={56} />
      <h1 className="mt-5 text-2xl font-bold">{online ? "This page didn't load" : "You're offline"}</h1>
      <p className="mt-2 max-w-md text-muted">
        {online
          ? "Something went wrong on our side. Trying again usually fixes it. If it keeps happening, tell us and include the code below."
          : "Your phone or computer lost its connection. Reconnect, then try again."}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button onClick={reset} className="btn btn-primary">Try again</button>
        <Link href="/" className="btn btn-outline">Go home</Link>
        {online && <Link href="/help#contact" className="btn btn-outline">Contact us</Link>}
      </div>
      {online && error.digest && <p className="mt-4 text-xs text-muted">Error code: {error.digest}</p>}
    </div>
  );
}
