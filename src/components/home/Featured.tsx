"use client";

import Link from "next/link";
import { EmptyState, LoadError, LoadingBlocks } from "@/components/ui/states";
import { LotCard } from "@/features/auction/components/LotCard";
import { useLoad } from "@/hooks/use-load";
import { searchLots } from "@/lib/auction-api";
import { Section } from "./Section";

const GRID = "grid gap-5 sm:grid-cols-2 lg:grid-cols-4";

const loadLots = async () => {
  const result = await searchLots({ result: ["available"], sort: "lot_date", seq: "DESC", page: 0, per_page: 8 });
  return result.data;
};

export default function Featured() {
  const lots = useLoad(loadLots);
  return (
    <Section
      title="Up for auction now"
      text="These lots come from the auction houses’ own lists. Open one to see its photos and send your offer."
      link={{ href: "/vehicles/auction", label: "All auction lots" }}
    >
      {lots.error ? <LoadError what="The auction lots" message={lots.error} onRetry={lots.reload} /> : null}
      {lots.loading ? <LoadingBlocks count={4} wrapper={GRID} className="h-[400px]" /> : null}
      {lots.data?.length === 0 ? (
        <EmptyState title="No lots open right now" text="New lots are added before every auction day.">
          <Link href="/vehicles/auction" className="btn btn-red">Search all lots</Link>
        </EmptyState>
      ) : null}
      {lots.data?.length ? <div className={GRID}>{lots.data.map((lot) => <LotCard key={lot.lotId} lot={lot} />)}</div> : null}
    </Section>
  );
}
