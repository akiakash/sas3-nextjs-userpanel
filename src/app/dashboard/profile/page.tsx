"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { PageTitle } from "@/components/ui/page-title";
import { useAuth } from "@/contexts/auth-context";
import { ApiError } from "@/lib/api-client";
import { updateProfile } from "@/lib/auth-api";
import { whatsappUrl } from "@/lib/contact";
import { COUNTRIES, TITLES } from "@/lib/countries";
import type { Customer } from "@/types/customer";

const STATUS = {
  permitted: { label: "Approved", tone: "tag-go" },
  pending: { label: "Waiting for approval", tone: "tag-wait" },
  blocked: { label: "Blocked", tone: "tag-stop" },
} as const;

function formFor(user: Customer) {
  return { title: user.title || TITLES[0], name: user.fullName || "", country: user.country || "", telephone: user.phone || "" };
}

export default function ProfilePage() {
  const { user } = useAuth();
  return user ? <ProfileForm user={user} /> : null;
}

function ProfileForm({ user }: { user: Customer }) {
  const { refreshUser } = useAuth();
  const saved = formFor(user);
  const [form, setForm] = useState(saved);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const status = STATUS[user.status] ?? STATUS.pending;
  const changed = JSON.stringify(form) !== JSON.stringify(saved);
  // An older account can have a title that is not in the list. It stays as it is.
  const titles = TITLES.includes(saved.title) ? TITLES : [saved.title, ...TITLES];
  const set = (key: keyof typeof form) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  async function save(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await updateProfile({ title: form.title, name: form.name.trim(), country: form.country.trim(), telephone: form.telephone.trim() });
      await refreshUser();
      toast.success("Changes saved");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Your changes were not saved. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageTitle title="Profile" text="Your name and contact details." />
      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_320px]">
        <form onSubmit={save} className="panel grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
          <label className="field">
            Title
            <select className="control" value={form.title} onChange={set("title")}>{titles.map((title) => <option key={title}>{title}</option>)}</select>
          </label>
          <label className="field">Full name or company<input className="control" required minLength={2} autoComplete="name" value={form.name} onChange={set("name")} /></label>
          <label className="field">
            Country
            <input className="control" required minLength={2} list="countries" autoComplete="country-name" value={form.country} onChange={set("country")} />
            <datalist id="countries">{COUNTRIES.map((country) => <option key={country} value={country} />)}</datalist>
          </label>
          <label className="field">Phone with country code<input className="control" type="tel" required minLength={5} autoComplete="tel" value={form.telephone} onChange={set("telephone")} /></label>
          {error ? <p role="alert" className="text-red-deep sm:col-span-2">{error}</p> : null}
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <button type="submit" className="btn btn-red" disabled={!changed || saving}>{saving ? "Saving…" : "Save changes"}</button>
            {changed ? <button type="button" className="btn btn-line" onClick={() => setForm(saved)}>Undo changes</button> : null}
          </div>
        </form>
        <section className="grid gap-5">
          <dl className="sheet">
            <div><dt>Customer reference</dt><dd className="!text-lg !leading-7">{user.referenceCode || "—"}</dd></div>
            <div><dt>Email</dt><dd>{user.email}</dd></div>
            <div><dt>Account</dt><dd className="pt-1"><span className={`tag ${status.tone}`}>{status.label}</span></dd></div>
          </dl>
          <p className="text-steel">
            To change your email or password,{" "}
            <a className="link" target="_blank" rel="noreferrer" href={whatsappUrl(`Hello SAS3, I want to change the login details of my account ${user.referenceCode ?? ""}.`)}>ask our team on WhatsApp</a>.
          </p>
        </section>
      </div>
    </>
  );
}
