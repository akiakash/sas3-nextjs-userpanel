import type { ReactNode } from "react";
import { AuctionChrome } from "@/components/layout/auction-chrome";

export default function VehiclesLayout({ children }: { children: ReactNode }) {
  return <AuctionChrome>{children}</AuctionChrome>;
}
