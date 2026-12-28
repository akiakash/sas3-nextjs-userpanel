"use client";

import { useState, type FormEvent } from "react";
import { SiteShell } from "@/components/layout/site-nav";
import { OFFICE_HOURS, OFFICE_PHONE, OFFICE_PHONE_HREF, PHONE, PHONE_HREF, whatsappUrl } from "@/lib/contact";

const TOPICS = ["A car at auction", "A car in stock", "A car you should find for me", "Something else"];
const EMPTY = { name: "", email: "", phone: "", topic: TOPICS[0], message: "" };

export default function InquiryPage() {
  const [form, setForm] = useState(EMPTY);
  const [openedUrl, setOpenedUrl] = useState("");
  const set = (key: keyof typeof EMPTY) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  function submit(event: FormEvent) {
    event.preventDefault();
    const url = whatsappUrl([
      `Name: ${form.name.trim()}`,
      `Email: ${form.email.trim()}`,
      ...(form.phone.trim() ? [`Phone: ${form.phone.trim()}`] : []),
      `About: ${form.topic}`,
      "",
      form.message.trim(),
    ].join("\n"));
    window.open(url, "_blank", "noopener,noreferrer");
    setOpenedUrl(url);
  }

  return (
    <SiteShell>
      <div className="shell grid gap-12 py-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-20 lg:py-16">
        <div>
          <h1 className="display text-4xl lg:text-5xl">Ask us anything</h1>
          <p className="mt-4 max-w-[60ch] text-lg text-steel">
            Tell us the car, your budget and your port. Your message opens in WhatsApp, ready to send to our Tokyo team.
          </p>
          {openedUrl ? (
            <div className="panel mt-8 p-6" role="status">
              <h2 className="text-lg font-semibold">Your message is ready in WhatsApp</h2>
              <p className="mt-1 text-steel">Press send there so that we get it.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href={openedUrl} target="_blank" rel="noreferrer" className="btn btn-red">Open WhatsApp again</a>
                <button type="button" className="btn btn-line" onClick={() => setOpenedUrl("")}>Change my message</button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-8 grid max-w-[720px] gap-5 sm:grid-cols-2">
              <label className="field">Full name<input className="control" required autoComplete="name" value={form.name} onChange={set("name")} /></label>
              <label className="field">Email<input className="control" type="email" required autoComplete="email" value={form.email} onChange={set("email")} /></label>
              <label className="field">Phone (optional)<input className="control" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} /></label>
              <label className="field">
                What is it about?
                <select className="control" value={form.topic} onChange={set("topic")}>{TOPICS.map((topic) => <option key={topic}>{topic}</option>)}</select>
              </label>
              <label className="field sm:col-span-2">
                Your message
                <textarea className="control" rows={6} required value={form.message} onChange={set("message")} placeholder="Lot numbers, budget, port, and when you need the car" />
              </label>
              <button type="submit" className="btn btn-red sm:col-span-2 sm:justify-self-start">Continue in WhatsApp</button>
            </form>
          )}
        </div>
        <aside className="self-start border-t-[3px] border-red pt-5">
          <h2 className="text-lg font-semibold">SAS3 Trading, Tokyo</h2>
          <dl className="mt-4 grid gap-4">
            <div><dt className="text-steel">Mobile and WhatsApp</dt><dd className="text-lg font-semibold"><a href={PHONE_HREF} className="hover:text-red">{PHONE}</a></dd></div>
            <div><dt className="text-steel">Office</dt><dd className="text-lg font-semibold"><a href={OFFICE_PHONE_HREF} className="hover:text-red">{OFFICE_PHONE}</a></dd></div>
            <div><dt className="text-steel">Open</dt><dd>{OFFICE_HOURS}</dd></div>
          </dl>
        </aside>
      </div>
    </SiteShell>
  );
}
