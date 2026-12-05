import type { Metadata } from "next";
import { AuthShell } from "@/components/store/auth-shell";
import { ResetForm } from "@/components/store/auth-forms";

export const metadata: Metadata = {
  title: "Choose a new password",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthShell title="Set a new password." subtitle="Choose something you do not use anywhere else.">
      <ResetForm token={token ?? ""} />
    </AuthShell>
  );
}
