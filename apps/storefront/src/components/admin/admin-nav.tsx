"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, Boxes, FileText, RotateCcw, Users, Shield, Settings, Sparkles, ArrowUpRight } from "lucide-react";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: Package },
  { href: "/admin/products", label: "Products", icon: Boxes },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/content", label: "Content", icon: FileText },
  { href: "/admin/returns", label: "Returns", icon: RotateCcw },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/staff", label: "Staff & roles", icon: Shield },
  { href: "/admin/ai", label: "AI assistant", icon: Sparkles },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-0.5" aria-label="Admin navigation">
      {NAV.map((item) => {
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            data-active={active}
            className="admin-nav-item"
          >
            <Icon size={15} strokeWidth={1.6} />
            {item.label}
          </Link>
        );
      })}
      <Link
        href="/"
        className="mt-6 flex items-center gap-2 px-3 font-mono text-[8px] uppercase tracking-[0.16em] text-porcelain/40 transition-colors hover:text-porcelain"
      >
        <ArrowUpRight size={12} /> View storefront
      </Link>
    </nav>
  );
}
