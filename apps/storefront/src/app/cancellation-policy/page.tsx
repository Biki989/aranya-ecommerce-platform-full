import { PolicyPage, policyMetadata } from "@/components/store/policy-page";

export const metadata = policyMetadata("Cancellation Policy", "/cancellation-policy");

export default function Page() {
  return <PolicyPage slug="returns" fallbackTitle="Cancellation Policy" />;
}
