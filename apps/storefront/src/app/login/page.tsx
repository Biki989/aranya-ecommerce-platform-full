import type { Metadata } from "next";
import { AuthShell } from "@/components/store/auth-shell";
import { LoginForm } from "@/components/store/auth-forms";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthShell title="Welcome back." subtitle="Sign in to view orders, saved addresses and wishlists.">
      <LoginForm next={next ?? "/account"} />
    </AuthShell>
  );
}
