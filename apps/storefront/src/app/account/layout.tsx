import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/auth-server";
import { AccountNav } from "@/components/store/account-nav";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/login?next=/account");

  return (
    <div className="container-x pb-20 pt-10 md:pb-28">
      <header className="pb-6">
        <p className="eyebrow text-ink/45">Your account</p>
        <h1 className="display-lg mt-2 text-[clamp(34px,4.6vw,56px)]">
          Hello, <span className="italic text-cobalt">{customer.firstName || "there"}.</span>
        </h1>
        <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-ink/40">{customer.email}</p>
      </header>
      <AccountNav />
      <div className="mt-8">{children}</div>
    </div>
  );
}
