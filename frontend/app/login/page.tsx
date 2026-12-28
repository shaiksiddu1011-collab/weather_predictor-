"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function sendLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const supabase = createClient();
    const redirectTo = new URL("/auth/callback?next=/account", window.location.origin).toString();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo, shouldCreateUser: true },
    });
    setMessage(error ? error.message : "Check your email for the secure sign-in link.");
    setBusy(false);
  }

  return (
    <main className="auth-shell">
      <Link href="/" className="back-link">← EarthSystem AI</Link>
      <section className="auth-card">
        <p className="eyebrow">SECURE ACCESS</p>
        <h1>Sign in to your research workspace</h1>
        <p className="auth-copy">We will email you a one-time sign-in link. No password is required.</p>
        <form onSubmit={sendLink} className="auth-form">
          <label htmlFor="email">Email address</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          <button disabled={busy}>{busy ? "Sending link…" : "Email me a sign-in link"}</button>
        </form>
        {message && <p className="form-message" role="status">{message}</p>}
        <p className="auth-footnote">Access is protected by Supabase Auth and row-level security.</p>
      </section>
    </main>
  );
}
