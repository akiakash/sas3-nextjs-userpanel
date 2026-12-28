"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/auth-context";
import { useLoginRedirect } from "@/hooks/use-login-redirect";
import { ApiError } from "@/lib/api-client";
import { createNegotiation } from "@/lib/negotiations-api";

type OfferDialogProps = {
  title: string;
  heading: string;
  facts: Array<{ label: string; value: string }>;
  /** Whole yen. */
  suggestedOffer: number | null;
  target: { lotId: string } | { orderEntryId: string };
  onClose: () => void;
};

/** The customer's offer for an auction lot or a car in stock. Sending it opens a chat with SAS3. */
export function OfferDialog({ title, heading, facts, suggestedOffer, target, onClose }: OfferDialogProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const goToLogin = useLoginRedirect();
  const [offer, setOffer] = useState(suggestedOffer ? String(suggestedOffer) : "");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const amount = Number(offer);
    if (!Number.isInteger(amount) || amount < 1) {
      setError("Enter your offer in yen, for example 1,480,000.");
      return;
    }
    setError("");
    setSending(true);
    try {
      const thread = await createNegotiation({ ...target, offerAmount: amount, note: note.trim() || undefined });
      toast.success(thread.reused ? "You already have an offer for this car. Opening it." : "Offer sent to SAS3");
      onClose();
      router.push(`/dashboard/negotiations?thread=${thread.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The offer was not sent. Try again.");
      setSending(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[92svh] max-w-lg gap-0 overflow-y-auto p-0">
        <div className="border-b px-6 py-4 pr-12">
          <DialogTitle className="display text-xl">{heading}</DialogTitle>
          <DialogDescription className="mt-1 text-[15px] text-steel">{title}</DialogDescription>
        </div>
        <div className="grid gap-5 px-6 py-5">
          <dl className="sheet grid-cols-2">
            {facts.map((fact) => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}
          </dl>
          {isAuthenticated ? (
            <form onSubmit={submit} className="grid gap-5">
              <label className="field">
                Your offer in yen
                <span className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-normal text-steel" aria-hidden>¥</span>
                  <input
                    className="control pl-7 tabular-nums"
                    inputMode="numeric"
                    value={offer ? Number(offer).toLocaleString("en-US") : ""}
                    onChange={(event) => setOffer(event.target.value.replace(/\D/g, "").slice(0, 12))}
                    aria-invalid={Boolean(error)}
                    required
                  />
                </span>
              </label>
              <label className="field">
                Note for our team (optional)
                <textarea className="control" rows={3} maxLength={2000} value={note} onChange={(event) => setNote(event.target.value)} />
              </label>
              {error ? <p role="alert" className="text-red-deep">{error}</p> : null}
              <div className="flex flex-wrap justify-end gap-3">
                <button type="button" className="btn btn-line" onClick={onClose}>Cancel</button>
                <button type="submit" className="btn btn-red" disabled={sending}>{sending ? "Sending…" : "Send offer"}</button>
              </div>
            </form>
          ) : (
            <div className="grid gap-4">
              <p>Log in to send an offer. We will bring you back to this page.</p>
              <div className="flex flex-wrap gap-3">
                <button type="button" className="btn btn-red" onClick={goToLogin}>Log in</button>
                <button type="button" className="btn btn-line" onClick={() => router.push("/register")}>Open account</button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
