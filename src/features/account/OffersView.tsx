"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CarFront, Search } from "lucide-react";
import { EmptyState, LoadError, LoadingBlocks } from "@/components/ui/states";
import { PageTitle } from "@/components/ui/page-title";
import { formatLotMileage } from "@/features/auction/auction-utils";
import { ApiError } from "@/lib/api-client";
import { formatDateTime, formatDay, formatMoney, formatUnit } from "@/lib/format";
import {
  getNegotiation,
  listNegotiations,
  sendNegotiationMessage,
  type NegotiationStatus,
  type NegotiationThreadDetail,
  type NegotiationThreadSummary,
} from "@/lib/negotiations-api";
import { cn } from "@/lib/utils";

const POLL_MS = 4000;
const TYPES = { all: "All", auction: "Auction", stock: "Stock" } as const;
type OfferType = keyof typeof TYPES;

const STATUS: Record<NegotiationStatus, { label: string; tone: string }> = {
  active: { label: "Open", tone: "tag-wait" },
  won: { label: "Won", tone: "tag-go" },
  lost: { label: "Lost", tone: "tag-stop" },
  closed: { label: "Closed", tone: "" },
};

const isStock = (thread: NegotiationThreadSummary) => thread.sourceType === "stock";
const numberLabel = (thread: NegotiationThreadSummary) => `${isStock(thread) ? "Stock" : "Lot"} ${thread.lotNo || "—"}`;

function statusOf(thread: NegotiationThreadSummary) {
  if (thread.status === "active" && !thread.replyNeeded) return { label: "SAS3 replied", tone: "tag-go" };
  return STATUS[thread.status] ?? STATUS.closed;
}

/** Changes the address without loading the page again, so refresh and Back keep the place. */
function setAddress(key: string, value: string) {
  const params = new URLSearchParams(window.location.search);
  if (value) params.set(key, value);
  else params.delete(key);
  const query = params.toString();
  window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
}

export default function OffersView() {
  const params = useSearchParams();
  const wantedType = params.get("type");
  const type: OfferType = wantedType === "auction" || wantedType === "stock" ? wantedType : "all";
  const selectedId = params.get("thread");
  const [threads, setThreads] = useState<NegotiationThreadSummary[] | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const loadList = useCallback(async (quiet: boolean) => {
    try {
      setThreads(await listNegotiations());
      setError("");
    } catch (err) {
      // A failed check in the background is tried again in a few seconds.
      if (!quiet) setError(err instanceof ApiError ? err.message : "Check your internet connection.");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading starts with the page
    void loadList(false);
    const timer = window.setInterval(() => { if (!document.hidden) void loadList(true); }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [loadList]);

  const needle = query.trim().toLowerCase();
  const shown = (threads ?? []).filter((thread) =>
    (type === "all" || isStock(thread) === (type === "stock"))
    && (!needle || [thread.vehicleTitle, thread.referenceCode, thread.lotNo].some((value) => value?.toLowerCase().includes(needle))));

  const intro = <PageTitle title="Offers" text="Your offers for auction lots and stock cars, with the messages about each one." />;
  if (!threads) {
    return <>{intro}{error ? <LoadError what="Your offers" message={error} onRetry={() => void loadList(false)} /> : <LoadingBlocks count={4} wrapper="grid gap-3" className="h-24" />}</>;
  }
  if (threads.length === 0 && !selectedId) {
    return (
      <>
        {intro}
        <EmptyState title="No offers yet" text="Send an offer for an auction lot, or ask about a car in stock. Our replies come here.">
          <Link href="/vehicles/auction" className="btn btn-red">Search auctions</Link>
          <Link href="/vehicles/stock" className="btn btn-line">See cars in stock</Link>
        </EmptyState>
      </>
    );
  }

  return (
    <>
      <div className={cn(selectedId && "hidden md:block")}>{intro}</div>
      <div className="panel grid overflow-hidden md:h-[calc(100svh-250px)] md:min-h-[540px] md:grid-cols-[300px_minmax(0,1fr)]">
        <section aria-label="Your offers" className={cn("flex min-h-0 flex-col md:border-r", selectedId && "hidden md:flex")}>
          <div className="grid gap-2 border-b p-3">
            <label className="relative">
              <span className="sr-only">Search offers</span>
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-steel" aria-hidden />
              <input type="search" className="control !h-10 !pl-9 !text-sm" placeholder="Car, lot or reference" value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
            <div className="grid grid-cols-3 rounded-lg border border-chrome p-[3px]" role="group" aria-label="Show offers">
              {(Object.keys(TYPES) as OfferType[]).map((key) => (
                <button key={key} type="button" aria-pressed={type === key} onClick={() => setAddress("type", key === "all" ? "" : key)} className={cn("h-8 rounded-sm text-sm font-medium", type === key && "bg-ink text-white")}>{TYPES[key]}</button>
              ))}
            </div>
          </div>
          <ul className="thin-scroll min-h-0 flex-1 divide-y overflow-y-auto">
            {shown.map((thread) => {
              const status = statusOf(thread);
              return (
                <li key={thread.id}>
                  <button
                    type="button"
                    aria-current={thread.id === selectedId || undefined}
                    onClick={() => setAddress("thread", thread.id)}
                    className={cn("block w-full border-l-[3px] border-transparent px-4 py-3 text-left hover:bg-concrete", thread.id === selectedId && "border-red bg-concrete")}
                  >
                    <span className="block font-semibold leading-snug">{thread.vehicleTitle}</span>
                    <span className="mt-0.5 block text-sm text-steel">{numberLabel(thread)}, {formatDateTime(thread.lastMessageAt)}</span>
                    <span className="mt-2 flex items-center justify-between gap-2">
                      <span className="font-semibold tabular-nums">{formatMoney(thread.offerAmount, thread.currency)}</span>
                      <span className={cn("tag", status.tone)}>{status.label}</span>
                    </span>
                  </button>
                </li>
              );
            })}
            {shown.length === 0 ? <li className="p-6 text-center text-steel">No offers match</li> : null}
          </ul>
        </section>
        {selectedId ? <Conversation key={selectedId} id={selectedId} onSent={() => void loadList(true)} /> : (
          <div className="hidden place-items-center p-8 text-center text-steel md:grid">Choose an offer to see its messages</div>
        )}
      </div>
    </>
  );
}

function Conversation({ id, onSent }: { id: string; onSent: () => void }) {
  const [thread, setThread] = useState<NegotiationThreadDetail | null>(null);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const latest = useRef(0);

  const load = useCallback(async (quiet: boolean) => {
    const request = ++latest.current;
    try {
      const next = await getNegotiation(id);
      // A message sent in the meantime is newer than this answer.
      if (request !== latest.current) return;
      setThread(next);
      setError("");
    } catch (err) {
      if (!quiet && request === latest.current) setError(err instanceof ApiError ? err.message : "Check your internet connection.");
    }
  }, [id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading starts with the conversation
    void load(false);
    const timer = window.setInterval(() => { if (!document.hidden) void load(true); }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [load]);

  const messageCount = thread?.messages.length ?? 0;
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messageCount]);

  async function send(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setSending(true);
    setSendError("");
    latest.current += 1;
    try {
      const next = await sendNegotiationMessage(id, text);
      latest.current += 1;
      setThread(next);
      setDraft("");
      onSent();
    } catch (err) {
      setSendError(err instanceof ApiError ? err.message : "The message was not sent. Try again.");
    } finally {
      setSending(false);
    }
  }

  const back = <button type="button" className="link inline-flex items-center gap-2 px-4 pt-4 md:hidden" onClick={() => setAddress("thread", "")}><ArrowLeft size={16} aria-hidden /> All offers</button>;
  if (!thread) {
    return <div>{back}<div className="p-4">{error ? <LoadError what="This offer" message={error} onRetry={() => void load(false)} /> : <LoadingBlocks count={3} wrapper="grid gap-3" className="h-20" />}</div></div>;
  }

  const open = thread.status === "active";
  const status = statusOf(thread);
  const carHref = isStock(thread)
    ? thread.orderEntryId && `/vehicles/stock/${encodeURIComponent(thread.orderEntryId)}`
    : thread.lotId && `/vehicles/auction/${encodeURIComponent(thread.lotId)}`;
  const facts: Array<[string, string]> = [
    ["Your offer", formatMoney(thread.offerAmount, thread.currency)],
    [isStock(thread) ? "Price" : "Start price", formatMoney(thread.listPriceYen)],
    ...(isStock(thread) ? [] : [["Auction day", formatDay(thread.lotDate)], ["Grade", thread.scoresEn || thread.gradeEn || "—"]] as Array<[string, string]>),
    ["Mileage", isStock(thread) ? formatUnit(thread.mileage, "km") : formatLotMileage(thread.mileage)],
    ["Chassis", thread.modelTypeEn || "—"],
  ];

  return (
    <section aria-label={thread.vehicleTitle} className="flex min-h-0 min-w-0 flex-col max-md:h-[calc(100svh-150px)] max-md:min-h-[480px]">
      {back}
      <header className="border-b p-4">
        <div className="flex gap-4">
          {thread.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thread.imageUrl} alt="" className="hidden h-[72px] w-24 shrink-0 rounded-sm object-cover sm:block" />
          ) : <span className="hidden h-[72px] w-24 shrink-0 place-items-center rounded-sm bg-concrete text-steel sm:grid"><CarFront size={24} strokeWidth={1.5} aria-hidden /></span>}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h2 className="text-lg font-semibold leading-snug">{carHref ? <Link href={carHref} className="hover:text-red hover:underline">{thread.vehicleTitle}</Link> : thread.vehicleTitle}</h2>
              <span className={cn("tag", status.tone)}>{status.label}</span>
            </div>
            <p className="text-sm text-steel">{[thread.referenceCode, isStock(thread) ? null : thread.auctionName, numberLabel(thread)].filter(Boolean).join(", ")}</p>
          </div>
        </div>
        <dl className="sheet mt-3 grid-cols-2 lg:grid-cols-3">
          {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      </header>
      <div ref={listRef} className="thin-scroll min-h-0 flex-1 overflow-y-auto bg-concrete p-4" aria-live="polite">
        <ol className="grid gap-3">
          {thread.messages.map((message) => {
            const mine = message.senderType === "customer";
            return (
              <li key={message.id} className={cn("max-w-[84%] rounded-lg px-4 py-3", mine ? "justify-self-end bg-ink text-white" : "justify-self-start bg-white")}>
                <p className={cn("text-[13px]", mine ? "text-chrome" : "text-steel")}>{mine ? "You" : message.senderName || "SAS3"}, {formatDateTime(message.createdAt)}</p>
                <p className="mt-0.5 whitespace-pre-wrap break-words">{message.body}</p>
              </li>
            );
          })}
        </ol>
      </div>
      {open ? (
        <form onSubmit={send} className="border-t p-3">
          {sendError ? <p role="alert" className="mb-2 text-red-deep">{sendError}</p> : null}
          <div className="flex items-end gap-2">
            <textarea className="control min-w-0 flex-1" rows={2} aria-label="Your message" placeholder="Write to SAS3" value={draft} onChange={(event) => setDraft(event.target.value)} />
            <button type="submit" className="btn btn-red" disabled={sending || !draft.trim()}>{sending ? "Sending…" : "Send"}</button>
          </div>
        </form>
      ) : <p className="border-t p-4 text-center text-steel">This offer is closed. You can still read the messages.</p>}
    </section>
  );
}
