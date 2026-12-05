"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Package, MapPin, User, RotateCcw, Heart } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/account", label: "Profile", icon: User },
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/returns", label: "Returns", icon: RotateCcw },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
];

export function AccountNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-y border-ink/12 py-2">
      <nav className="flex flex-wrap gap-1" aria-label="Account">
        {ITEMS.map((item) => {
          const active = pathname === item.href || (item.href !== "/account" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.14em] transition-colors",
                active ? "bg-ink text-porcelain" : "text-ink/55 hover:text-ink"
              )}
            >
              <Icon size={13} /> {item.label}
            </Link>
          );
        })}
      </nav>
      <button
        onClick={async () => {
          await fetch("/api/auth/logout", { method: "POST" });
          router.push("/");
          router.refresh();
        }}
        className="flex items-center gap-2 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.14em] text-ink/45 transition-colors hover:text-ink"
      >
        <LogOut size={12} /> Sign out
      </button>
    </div>
  );
}
