import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/auth-server";
import { AdminNav } from "@/components/admin/admin-nav";
import Link from "next/link";
import { SignOutButton } from "@/components/admin/sign-out-button";

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  if (!staff) redirect("/admin/login");

  return (
    <div className="min-h-screen bg-[#F7F6F2]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col bg-ink px-4 py-6 text-porcelain lg:flex">
        <div className="px-3">
          <p className="font-display text-[24px] tracking-[0.04em]">ARANYA</p>
          <p className="mt-1 font-mono text-[7px] uppercase tracking-[0.3em] text-porcelain/35">Operations</p>
        </div>
        <div className="mt-8 flex-1">
          <AdminNav />
        </div>
        <div className="border-t border-porcelain/10 px-3 pt-4">
          <p className="text-[11px] text-porcelain/70">{staff.firstName} {staff.lastName}</p>
          <p className="mt-0.5 font-mono text-[7px] uppercase tracking-[0.14em] text-porcelain/35">{staff.email}</p>
        </div>
      </aside>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ink/10 bg-[#F7F6F2]/95 px-5 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <span className="font-display text-[18px] lg:hidden">ARANYA</span>
            <span className="hidden font-mono text-[8px] uppercase tracking-[0.2em] text-ink/40 sm:block">
              Merchant administration
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/" className="font-mono text-[8px] uppercase tracking-[0.14em] text-ink/50 hover:text-ink">
              Storefront
            </Link>
            <span className="h-4 w-px bg-ink/15" />
            <span className="border border-ink/15 px-2 py-1 font-mono text-[7px] uppercase tracking-[0.12em] text-ink/60">
              {staff.role}
            </span>
            <SignOutButton />
          </div>
        </header>
        <main className="px-5 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
