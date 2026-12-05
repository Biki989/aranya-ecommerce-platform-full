"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/header";
import { CartDrawer } from "@/components/store/cart-drawer";
import { AIAssistant } from "@/components/store/ai-assistant";

export function StoreChrome({
  children,
  announcement,
  footer,
}: {
  children: React.ReactNode;
  announcement: string;
  footer: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) return <>{children}</>;

  return (
    <>
      <Header announcement={announcement} />
      <main className="pt-[100px]">{children}</main>
      {footer}
      <CartDrawer />
      <AIAssistant />
    </>
  );
}
