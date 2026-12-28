"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthShell } from "@/components/layout/auth-shell";
import { PasswordField } from "@/components/ui/password-field";
import { useAuth } from "@/contexts/auth-context";
import { ApiError } from "@/lib/api-client";
import { whatsappUrl } from "@/lib/contact";

function safeReturnPath(from: string | null): string {
  if (!from || !from.startsWith("/") || from.startsWith("//") || from.includes("\\")) return "/dashboard";
  return from;
}

function loginErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return "We could not log you in. Check your internet connection and try again.";
  if (error.status === 401) return "The email or password is not correct.";
  return error.message;
}

function LoginForm() {
  const router = useRouter();
  const { login, isAuthenticated, isLoading } = useAuth();
  const next = safeReturnPath(useSearchParams().get("from"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  // Runs after a login too, once the account is ready.
  useEffect(() => {
    if (!isLoading && isAuthenticated) router.replace(next);
  }, [isAuthenticated, isLoading, next, router]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSending(true);
    try {
      await login({ email: email.trim(), password });
    } catch (err) {
      setError(loginErrorMessage(err));
      setSending(false);
    }
  }

  if (isLoading || isAuthenticated) {
    return <p role="status" className="text-steel">{isAuthenticated ? "Opening your account…" : "One moment…"}</p>;
  }

  return (
    <>
      <form onSubmit={submit} className="grid gap-5">
        <label className="field">
          Email
          <input className="control" type="email" required autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <PasswordField value={password} onChange={setPassword} autoComplete="current-password" />
        {error ? <p role="alert" className="rounded-sm bg-red-tint px-4 py-3 text-red-deep">{error}</p> : null}
        <button type="submit" className="btn btn-red" disabled={sending}>{sending ? "Logging in…" : "Log in"}</button>
      </form>
      <div className="mt-8 grid gap-2 border-t pt-6">
        <p>No account yet? <Link href="/register" className="link">Open account</Link></p>
        <p>
          Forgot your password?{" "}
          <a className="link" href={whatsappUrl("Hello SAS3, I forgot the password of my account. My email is: ")} target="_blank" rel="noreferrer">Ask us for a new one</a>
        </p>
      </div>
    </>
  );
}

export default function LoginPage() {
  return (
    <AuthShell title="Log in" text="See your orders, payments and offers.">
      <Suspense fallback={<p className="text-steel">One moment…</p>}><LoginForm /></Suspense>
    </AuthShell>
  );
}
