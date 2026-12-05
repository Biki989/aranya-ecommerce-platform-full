import { PolicyPage, policyMetadata } from "@/components/store/policy-page";

export const metadata = policyMetadata("Terms & Conditions", "/terms");

export default function Page() {
  return <PolicyPage slug="terms" fallbackTitle="Terms & Conditions" />;
}
