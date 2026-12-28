import Link from "next/link";
import { HeroPhoto } from "./HeroPhoto";
import LotSearch from "./LotSearch";

export default function Hero() {
  return (
    <section className="grid lg:min-h-[640px] lg:grid-cols-[minmax(0,1.18fr)_minmax(0,1fr)]">
      <div className="order-2 flex items-center bg-concrete lg:order-1">
        <div className="w-full px-4 py-10 md:px-8 lg:py-14 lg:pl-[max(32px,calc(50vw-648px))] lg:pr-14">
          <h1 className="display text-[clamp(2.3rem,4.6vw,4rem)]">Buy your car straight from Japan’s auctions</h1>
          <p className="mt-5 max-w-[52ch] text-lg text-steel">
            Find a car, tell us your best price, and our team in Tokyo bids for you. We check it, handle the export papers and ship it to your port.
          </p>
          <div className="mt-8"><LotSearch /></div>
          <p className="mt-5">Can’t wait for an auction? <Link href="/vehicles/stock" className="link">See cars we already have in stock</Link></p>
        </div>
      </div>
      <div className="relative order-1 bg-ink h-[46svh] min-h-[300px] lg:order-2 lg:h-auto">
        <HeroPhoto alt="White Toyota Land Cruiser in a concrete garage with red pipes" />
      </div>
    </section>
  );
}
