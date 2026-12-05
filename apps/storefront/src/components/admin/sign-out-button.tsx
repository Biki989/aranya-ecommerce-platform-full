"use client";

import { useRouter } from "next/navigation";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/admin/login");
        router.refresh();
      }}
      className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink/45 transition-colors hover:text-ink"
    >
      Sign out
    </button>
  );
}
