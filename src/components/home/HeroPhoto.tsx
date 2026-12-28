import Image from "next/image";
import car from "../../../public/images/hero-car.jpg";

/** The Land Cruiser photo. The file is already the right size, and a blurred preview shows while it loads. */
export function HeroPhoto({ alt }: { alt: string }) {
  return <Image src={car} alt={alt} fill priority unoptimized placeholder="blur" className="object-cover object-[50%_72%]" />;
}
