import type { Metadata } from "next";
import { AuthShell } from "@/components/store/auth-shell";
import { ForgotForm } from "@/components/store/auth-forms";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="Forgot your password?" subtitle="Enter your email and we will send a reset link valid for 30 minutes.">
      <ForgotForm />
    </AuthShell>
  );
}
