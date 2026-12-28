import Link from "next/link";
import { Section } from "./Section";

const MAKES = [
  "Toyota", "Lexus", "Nissan", "Honda", "Mazda", "Subaru",
  "Mitsubishi", "Suzuki", "Daihatsu", "BMW", "Mercedes Benz", "Porsche",
];

export default function Brands() {
  return (
    <Section title="Search by make">
      <ul className="grid grid-cols-2 border-l border-t sm:grid-cols-3 lg:grid-cols-4">
        {MAKES.map((make) => (
          <li key={make} className="border-b border-r">
            <Link
              href={`/vehicles/auction?make=${encodeURIComponent(make)}`}
              className="display block px-4 py-5 text-xl hover:bg-ink hover:text-white sm:px-6 sm:py-6 sm:text-2xl"
            >
              {make}
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
