"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { RotateCw } from "lucide-react";
import { AuthShell } from "@/components/layout/auth-shell";
import { PasswordField } from "@/components/ui/password-field";
import { useAuth } from "@/contexts/auth-context";
import { ApiError } from "@/lib/api-client";
import { COUNTRIES, TITLES } from "@/lib/countries";

const EMPTY = { title: "Mr.", name: "", country: "", telephone: "", email: "", password: "" };
const CODE_LETTERS = "ABCDEFGHJKMNPQRSTUVWXY3456789";
const CODE_LENGTH = 5;

function newCode() {
  return Array.from({ length: CODE_LENGTH }, () => CODE_LETTERS[Math.floor(Math.random() * CODE_LETTERS.length)]).join("");
}

export default function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [code, setCode] = useState("");
  const [typedCode, setTypedCode] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [reference, setReference] = useState("");

  // The code is random, so it is made in the browser and not on the server.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setCode(newCode()), []);

  const set = (key: keyof typeof EMPTY) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  function changeCode() {
    setCode(newCode());
    setTypedCode("");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (typedCode.trim().toUpperCase() !== code) {
      setError("The letters did not match. Type the new ones.");
      changeCode();
      return;
    }
    setError("");
    setSending(true);
    try {
      const result = await register({
        ...form,
        name: form.name.trim(),
        country: form.country.trim(),
        telephone: form.telephone.trim(),
        email: form.email.trim(),
      });
      setReference(result.referenceCode);
      window.scrollTo({ top: 0 });
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError("This email or phone number already has an account. Log in, or use different details.");
      } else {
        setError(err instanceof ApiError ? err.message : "Your details were not sent. Check your internet connection and try again.");
      }
    } finally {
      setSending(false);
    }
  }

  if (reference) {
    return (
      <AuthShell title="We have your details" text="Our team checks every new account. You can log in once yours is approved.">
        <dl className="sheet"><div><dt>Your customer reference</dt><dd className="!text-xl !leading-8">{reference}</dd></div></dl>
        <p className="mt-4 text-steel">Keep this reference. Use it when you contact us.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/vehicles/auction" className="btn btn-red">Search auctions</Link>
          <Link href="/login" className="btn btn-line">Go to log in</Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Open account" text="Free to open. We check your details before you can send offers.">
      <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
        <label className="field">
          Title
          <select className="control" value={form.title} onChange={set("title")}>
            {TITLES.map((title) => <option key={title}>{title}</option>)}
          </select>
        </label>
        <label className="field">
          Full name or company
          <input className="control" required minLength={2} autoComplete="name" value={form.name} onChange={set("name")} />
        </label>
        <label className="field">
          Country
          <input className="control" required minLength={2} list="countries" autoComplete="country-name" value={form.country} onChange={set("country")} />
          <datalist id="countries">{COUNTRIES.map((country) => <option key={country} value={country} />)}</datalist>
        </label>
        <label className="field">
          Phone with country code
          <input className="control" type="tel" required minLength={5} autoComplete="tel" placeholder="+94 77 123 4567" value={form.telephone} onChange={set("telephone")} />
        </label>
        <label className="field sm:col-span-2">
          Email
          <input className="control" type="email" required autoComplete="username" value={form.email} onChange={set("email")} />
        </label>
        <div className="sm:col-span-2">
          <PasswordField
            value={form.password}
            onChange={(password) => setForm((current) => ({ ...current, password }))}
            autoComplete="new-password"
            minLength={8}
            hint="At least 8 characters"
          />
        </div>
        <div className="grid items-end gap-3 sm:col-span-2 sm:grid-cols-[auto_1fr]">
          <div className="flex h-11 items-center gap-1 rounded-sm bg-ink pl-4 text-white">
            <span className="select-none text-lg font-semibold tracking-[0.25em]" aria-label={code.split("").join(" ")}>{code}</span>
            <button type="button" onClick={changeCode} aria-label="Show other letters" className="grid h-11 w-11 place-items-center"><RotateCw size={16} aria-hidden /></button>
          </div>
          <label className="field">
            Type these letters
            <input className="control" required autoComplete="off" autoCapitalize="characters" maxLength={CODE_LENGTH} value={typedCode} onChange={(event) => setTypedCode(event.target.value)} />
          </label>
        </div>
        {error ? <p role="alert" className="rounded-sm bg-red-tint px-4 py-3 text-red-deep sm:col-span-2">{error}</p> : null}
        <button type="submit" className="btn btn-red sm:col-span-2" disabled={sending}>{sending ? "Sending…" : "Open account"}</button>
      </form>
      <p className="mt-8 border-t pt-6">Already have an account? <Link href="/login" className="link">Log in</Link></p>
    </AuthShell>
  );
}
