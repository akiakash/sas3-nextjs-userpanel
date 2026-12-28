import AuctionProcess from "@/components/home/AuctionProcess";
import Brands from "@/components/home/Brands";
import Featured from "@/components/home/Featured";
import FeaturedStock from "@/components/home/FeaturedStock";
import Hero from "@/components/home/Hero";
import { SiteShell } from "@/components/layout/site-nav";

export default function Home() {
  return (
    <SiteShell>
      <Hero />
      <Featured />
      <FeaturedStock />
      <Brands />
      <AuctionProcess />
    </SiteShell>
  );
}
