import { Suspense } from "react";
import OffersView from "@/features/account/OffersView";

export default function OffersPage() {
  return <Suspense fallback={null}><OffersView /></Suspense>;
}
