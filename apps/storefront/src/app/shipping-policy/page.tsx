import { PolicyPage, policyMetadata } from "@/components/store/policy-page";

export const metadata = policyMetadata("Shipping Policy", "/shipping-policy");

export default function Page() {
  return <PolicyPage slug="shipping" fallbackTitle="Shipping Policy" />;
}
