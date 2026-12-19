"use client";
import Link from "next/link";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="content">
      <div className="eyebrow">SOMETHING WENT WRONG</div>
      <h1>This page could not be shown.</h1>
      <p>No money has moved and nothing was submitted by this error. Try again, or return to the home page. If someone contacts you claiming this error locked your account and asks for a password or code, it is a scam — Monarchis never asks for those.</p>
      <div className="cta-row">
        <button type="button" className="goldbtn" onClick={reset}>Try again</button>
        <Link className="outline" href="/">Home</Link>
        <Link className="outline" href="/status">Service status</Link>
      </div>
    </main>
  );
}
