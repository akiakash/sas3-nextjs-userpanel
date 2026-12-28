import { Suspense } from "react";
import AuctionSearchView from "@/features/auction/AuctionSearchView";

export default function VehiclesAuctionPage() {
  return <Suspense fallback={null}><AuctionSearchView /></Suspense>;
}
