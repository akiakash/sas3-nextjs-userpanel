import Link from "next/link";
import { Section } from "./Section";

const STEPS = [
  {
    title: "Open an account",
    text: "Registering is free. Our team checks your details, then you place a refundable deposit so we can bid for you.",
  },
  {
    title: "Choose your cars",
    text: "Search the lots and send us your best price for each one. We translate the auction sheet, so you know the car’s condition first.",
  },
  {
    title: "We bid in Japan",
    text: "Our auction desk bids up to your price on the day. You can follow every offer and talk to us in your account.",
  },
  {
    title: "We ship it to you",
    text: "When you win, we do the export papers, the inspection and the insurance, and book the ship. You can see where your car is at every stage.",
  },
];

export default function AuctionProcess() {
  return (
    <Section id="how-to-buy" title="How to buy" tinted>
      <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => (
          <li key={step.title} className="border-t-[3px] border-red pt-5">
            <h3 className="text-lg font-semibold">{index + 1}. {step.title}</h3>
            <p className="mt-2 text-steel">{step.text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/register" className="btn btn-red">Open account</Link>
        <Link href="/inquiry" className="btn btn-line">Ask a question first</Link>
      </div>
    </Section>
  );
}
