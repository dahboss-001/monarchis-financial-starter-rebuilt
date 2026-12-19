"use client";
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body>
        <main style={{ padding: "3rem 6vw", fontFamily: "Arial, sans-serif" }}>
          <h1>Monarchis Financial is unavailable right now.</h1>
          <p>This is a demonstration platform: no money is held or moved here, and this error has not changed any record. Never share a password, PIN or one-time code with anyone claiming to fix this for you.</p>
          <button type="button" onClick={reset}>Try again</button>
        </main>
      </body>
    </html>
  );
}
