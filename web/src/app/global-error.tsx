"use client";

import "./globals.css";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ padding: "var(--space-4)" }}>
        <h1>ZainCodes temporarily unavailable</h1>
        <p>A critical error occurred. Please retry in a moment.</p>
        {error.digest ? <p style={{ opacity: 0.7 }}>Ref: {error.digest}</p> : null}
        <button className="btn" type="button" onClick={reset} style={{ marginTop: "var(--space-3)" }}>
          Try again
        </button>
      </body>
    </html>
  );
}
