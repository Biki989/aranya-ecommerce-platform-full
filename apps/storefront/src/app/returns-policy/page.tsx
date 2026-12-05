import { PolicyPage, policyMetadata } from "@/components/store/policy-page";

export const metadata = policyMetadata("Returns & Refunds", "/returns-policy");

export default function Page() {
  return <PolicyPage slug="returns" fallbackTitle="Returns & Refunds" />;
}
