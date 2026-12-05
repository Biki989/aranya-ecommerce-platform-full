"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, ShoppingBag, User, X, Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useStore } from "@/components/store/store-context";
import { SearchOverlay } from "./search-overlay";

const NAV = [
  { label: "Shop", href: "/shop" },
  { label: "Ingredients", href: "/ingredients" },
  { label: "Our story", href: "/about" },
  { label: "FAQ", href: "/faq" },
];

export function Header({ announcement }: { announcement: string }) {
  const pathname = usePathname();
  const { count, setCartOpen } = useStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[60]">
        <div className="flex h-9 items-center justify-center bg-lime px-4">
          <p className="truncate text-[12.5px] font-medium tracking-[0.02em] text-ink">{announcement}</p>
        </div>
        <div className="border-b border-ink/8 bg-white/95 backdrop-blur-md">
          <div className="container-x grid h-16 grid-cols-[1fr_auto_1fr] items-center">
            <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-[13.5px] font-medium text-ink/70 transition-colors hover:text-ink"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <button
              onClick={() => setMenuOpen(true)}
              className="icon-btn -ml-3 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={20} strokeWidth={1.5} />
            </button>

            <Link href="/" aria-label="Aranya home" className="justify-self-center">
              <span className="font-display text-[27px] font-semibold leading-none tracking-[0.01em]">
                Aranya
              </span>
            </Link>

            <div className="flex items-center justify-end gap-0.5">
              <button
                onClick={() => setSearchOpen(true)}
                className="icon-btn"
                aria-label="Search products"
              >
                <Search size={18} strokeWidth={1.5} />
              </button>
              <Link href="/wishlist" className="icon-btn hidden sm:inline-flex" aria-label="Wishlist">
                <Heart size={18} strokeWidth={1.5} />
              </Link>
              <Link href="/account" className="icon-btn hidden sm:inline-flex" aria-label="Account">
                <User size={18} strokeWidth={1.5} />
              </Link>
              <button
                onClick={() => setCartOpen(true)}
                className="icon-btn relative"
                aria-label={`Open bag, ${count} items`}
              >
                <ShoppingBag size={18} strokeWidth={1.5} />
                {count > 0 ? (
                  <span className="absolute right-0 top-0 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-forest px-1 font-mono text-[9px] leading-none text-white">
                    {count}
                  </span>
                ) : null}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile navigation */}
      <div
        className={cn(
          "fixed inset-0 z-[85] flex flex-col bg-forest px-6 pb-10 pt-5 text-porcelain transition-all duration-500 [transition-timing-function:var(--ease-expo)] lg:hidden",
          menuOpen ? "visible opacity-100" : "invisible opacity-0"
        )}
        aria-hidden={!menuOpen}
      >
        <div className="flex items-center justify-between">
          <span className="font-display text-[26px] font-semibold">Aranya</span>
          <button onClick={() => setMenuOpen(false)} className="icon-btn" aria-label="Close menu">
            <X size={22} strokeWidth={1.5} />
          </button>
        </div>
        <nav className="mt-14 flex flex-col gap-1" aria-label="Mobile navigation">
          {NAV.map((item, i) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="flex items-baseline gap-4 border-b border-white/10 py-4"
            >
              <span className="font-mono text-[10px] text-lime">0{i + 1}</span>
              <span className="font-display text-[38px] font-semibold leading-none">{item.label}</span>
            </Link>
          ))}
          <Link
            href="/account"
            onClick={() => setMenuOpen(false)}
            className="mt-8 text-[13.5px] font-medium text-porcelain/70"
          >
            Account & orders
          </Link>
          <Link
            href="/wishlist"
            onClick={() => setMenuOpen(false)}
            className="mt-3 text-[13.5px] font-medium text-porcelain/70"
          >
            Wishlist
          </Link>
        </nav>
        <p className="mt-auto text-[11px] text-porcelain/35">
          The art of nature — since 2021
        </p>
      </div>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
