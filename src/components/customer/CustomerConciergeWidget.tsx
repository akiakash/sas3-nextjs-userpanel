"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, X } from "lucide-react";
import { OFFICE_HOURS, PHONE, whatsappUrl } from "@/lib/contact";

/** Help button on every page. Messages go to the SAS3 team on WhatsApp. */
export default function CustomerConciergeWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // The offers page has its own messages to SAS3.
  if (pathname === "/dashboard/negotiations") return null;

  function send(event: FormEvent) {
    event.preventDefault();
    window.open(whatsappUrl(message.trim()), "_blank", "noopener,noreferrer");
    setMessage("");
    setOpen(false);
  }

  return (
    <div className="fixed bottom-3 right-3 z-30 grid justify-items-end gap-3 2xl:bottom-6 2xl:right-6">
      {open ? (
        <section aria-label="Ask SAS3" className="w-[min(360px,calc(100vw-32px))] rounded-md border bg-white shadow-xl">
          <header className="border-b px-5 py-4">
            <h2 className="text-lg font-semibold">Ask SAS3</h2>
            <p className="text-sm text-steel">{OFFICE_HOURS}</p>
          </header>
          <form onSubmit={send} className="grid gap-4 px-5 py-4">
            <label className="field">
              Your question
              <textarea
                className="control"
                rows={4}
                required
                autoFocus
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="A lot number, a car you are looking for, or your port"
              />
              <small>This opens WhatsApp with your message ready to send to {PHONE}.</small>
            </label>
            <button type="submit" className="btn btn-red">Continue in WhatsApp</button>
            <Link href="/inquiry" className="link text-center text-sm" onClick={() => setOpen(false)}>Use the contact form instead</Link>
          </form>
        </section>
      ) : null}
      <button
        ref={buttonRef}
        type="button"
        className="btn h-12 min-w-12 border-ink bg-ink px-3 text-white shadow-lg hover:bg-black 2xl:px-5"
        aria-label={open ? "Close" : "Ask us"}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={18} aria-hidden /> : <MessageCircle size={18} aria-hidden />}
        <span className="hidden 2xl:inline">{open ? "Close" : "Ask us"}</span>
      </button>
    </div>
  );
}
