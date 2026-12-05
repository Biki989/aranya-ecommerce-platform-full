import type { Metadata } from "next";
import { AuthShell } from "@/components/store/auth-shell";
import { RegisterForm } from "@/components/store/auth-forms";

export const metadata: Metadata = {
  title: "Create account",
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return (
    <AuthShell title="Join Aranya." subtitle="Keep your orders, addresses and wishlist in one place.">
      <RegisterForm />
    </AuthShell>
  );
}
