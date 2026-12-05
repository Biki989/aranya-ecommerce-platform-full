import type { Metadata } from "next";
import { AddressManager } from "@/components/store/address-manager";

export const metadata: Metadata = { title: "Addresses", robots: { index: false, follow: false } };

export default function AddressesPage() {
  return <AddressManager />;
}
