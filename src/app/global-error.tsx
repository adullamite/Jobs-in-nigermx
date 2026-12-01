"use client";

// Last-resort screen if the root layout itself fails. It replaces the whole page,
// so it carries its own minimal styles instead of relying on the site stylesheet.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en-NG">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#F5F7FA", color: "#0F1B2D" }}>
        <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, textAlign: "center" }}>
          <div>
            <h1 style={{ fontSize: 24, margin: 0 }}>Jobs in NigerMx couldn&apos;t load</h1>
            <p style={{ color: "#4A5568", maxWidth: 420, lineHeight: 1.5 }}>
              Check your connection and try again. If it keeps happening, please contact us.
            </p>
            <button
              onClick={reset}
              style={{ minHeight: 44, padding: "0 20px", border: 0, borderRadius: 10, background: "#1F5FBF", color: "#fff", fontWeight: 600, fontSize: 16 }}
            >
              Try again
            </button>
            {error.digest && <p style={{ fontSize: 12, color: "#4A5568" }}>Error code: {error.digest}</p>}
          </div>
        </main>
      </body>
    </html>
  );
}
