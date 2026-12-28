import Link from "next/link";
import { Sas3Logo } from "@/components/layout/sas3-logo";
import { OFFICE_HOURS, OFFICE_PHONE, OFFICE_PHONE_HREF, PHONE, PHONE_HREF, whatsappUrl } from "@/lib/contact";

export function SiteFooter() {
  return (
    <footer className="border-t bg-concrete">
      <div className="shell grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div>
          <Sas3Logo height={68} />
          <p className="mt-4 max-w-[34ch] text-steel">SAS3 Trading Co., Ltd. Licensed car exporter and auction member in Tokyo, Japan.</p>
        </div>
        <nav aria-label="Find a car">
          <h2 className="font-semibold">Find a car</h2>
          <ul className="mt-3 grid gap-2 text-steel">
            <li><Link className="hover:text-red" href="/vehicles/auction">Auctions</Link></li>
            <li><Link className="hover:text-red" href="/vehicles/stock">Cars in stock</Link></li>
            <li><Link className="hover:text-red" href="/#how-to-buy">How to buy</Link></li>
          </ul>
        </nav>
        <nav aria-label="Your account">
          <h2 className="font-semibold">Your account</h2>
          <ul className="mt-3 grid gap-2 text-steel">
            <li><Link className="hover:text-red" href="/dashboard">My account</Link></li>
            <li><Link className="hover:text-red" href="/dashboard/orders">Orders</Link></li>
            <li><Link className="hover:text-red" href="/register">Open account</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="font-semibold">Contact</h2>
          <ul className="mt-3 grid gap-2 text-steel">
            <li>Mobile and WhatsApp: <a className="hover:text-red" href={PHONE_HREF}>{PHONE}</a></li>
            <li>Tokyo office: <a className="hover:text-red" href={OFFICE_PHONE_HREF}>{OFFICE_PHONE}</a></li>
            <li>{OFFICE_HOURS}</li>
            <li><a className="link" href={whatsappUrl()} target="_blank" rel="noreferrer">Message us on WhatsApp</a></li>
          </ul>
        </div>
      </div>
      <div className="shell"><p className="border-t border-chrome py-5 text-[13px] text-steel">© {new Date().getFullYear()} SAS3 Trading Co., Ltd.</p></div>
    </footer>
  );
}
