"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, MessageCircle, User, X } from "lucide-react";
import { Sas3Logo } from "@/components/layout/sas3-logo";
import { useAuth } from "@/contexts/auth-context";
import { PHONE, whatsappUrl } from "@/lib/contact";
import { cn } from "@/lib/utils";

const LINKS = [
  { label: "Auctions", href: "/vehicles/auction" },
  { label: "Cars in stock", href: "/vehicles/stock" },
  { label: "How to buy", href: "/#how-to-buy" },
  { label: "Contact", href: "/inquiry" },
];

/** The menu at the top of every page, public and signed in. */
export default function Header() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const firstName = user?.fullName?.trim().split(/\s+/)[0];

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b bg-white">
      <div className="shell flex h-[76px] items-center gap-3 lg:gap-8">
        <Sas3Logo height={56} linkTo="/" priority />

        <nav className="hidden h-full items-stretch gap-7 lg:flex" aria-label="Main">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isCurrent(link.href) ? "page" : undefined}
              className={cn(
                "flex items-center border-b-[3px] border-t-[3px] border-transparent font-medium hover:text-red",
                isCurrent(link.href) && "border-b-red",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noreferrer"
            className="mr-3 hidden items-center gap-2 font-medium hover:text-red xl:flex"
          >
            <MessageCircle size={17} aria-hidden /> WhatsApp {PHONE}
          </a>
          {isLoading ? <span className="h-10 w-28" /> : isAuthenticated ? (
            <>
              <Link href="/dashboard" className="btn btn-line btn-sm max-w-44">
                <User size={16} aria-hidden /> <span className="truncate">{firstName || "My account"}</span>
              </Link>
              <button type="button" onClick={logout} className="btn btn-line btn-sm hidden px-3 sm:inline-flex" aria-label="Log out" title="Log out">
                <LogOut size={16} aria-hidden />
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-line btn-sm">Log in</Link>
              <Link href="/register" className="btn btn-red btn-sm hidden sm:inline-flex">Open account</Link>
            </>
          )}
          <button
            type="button"
            className="btn btn-line btn-sm px-2.5 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
          </button>
        </div>
      </div>

      {open ? (
        <nav id="mobile-menu" aria-label="Main" className="absolute inset-x-0 border-b border-t bg-white shadow-lg lg:hidden">
          <ul className="shell grid py-2">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="block py-3 text-base font-medium" onClick={() => setOpen(false)}>{link.label}</Link>
              </li>
            ))}
            <li className="border-t">
              <a href={whatsappUrl()} target="_blank" rel="noreferrer" className="block py-3 text-base font-medium">WhatsApp {PHONE}</a>
            </li>
            {isAuthenticated ? (
              <li><button type="button" onClick={logout} className="block w-full py-3 text-left text-base font-medium">Log out</button></li>
            ) : (
              <li className="pb-2 sm:hidden"><Link href="/register" className="btn btn-red w-full" onClick={() => setOpen(false)}>Open account</Link></li>
            )}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
