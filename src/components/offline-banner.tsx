"use client";

import { useSyncExternalStore } from "react";

function subscribe(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

/** Thin bar under the header while the device has no connection. The page stays as it was. */
export function OfflineBanner() {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true, // server render: assume online
  );
  if (online) return null;
  return (
    <div role="status" className="sticky top-16 z-20 bg-amber text-navy">
      <p className="container-page py-2 text-sm font-semibold">
        You&apos;re offline. You can keep reading this page; anything you send will wait until you&apos;re back online.
      </p>
    </div>
  );
}
