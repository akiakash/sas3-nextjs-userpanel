import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { Toaster } from "sonner";

import { Providers } from "@/components/providers";
import "./globals.css";

const sans = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "SAS3 Trading | Cars from Japan's auctions",
  description:
    "Search Japanese car auctions, send your offer, and have SAS3 Trading bid, check and ship the car to you.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={sans.variable} data-scroll-behavior="smooth">
      <body className="min-h-svh antialiased">
        <Providers>{children}</Providers>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
