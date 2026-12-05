import { PolicyPage, policyMetadata } from "@/components/store/policy-page";

export const metadata = policyMetadata("Privacy Policy", "/privacy-policy");

export default function Page() {
  return <PolicyPage slug="privacy" fallbackTitle="Privacy Policy" />;
}
