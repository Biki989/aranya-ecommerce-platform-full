import type { Metadata } from "next";
import { all } from "@/lib/db";
import { getCurrentCustomer } from "@/lib/auth-server";
import { formatDate } from "@/lib/utils";
import { redirect } from "next/navigation";
import { RoleSelect } from "@/components/admin/role-select";

export const metadata: Metadata = { title: "Staff & roles", robots: { index: false, follow: false } };

export default async function AdminStaffPage() {
  const me = await getCurrentCustomer();
  if (!me) redirect("/admin/login");
  const staff = all<{
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    role: string;
    totp_enabled: number;
    created_at: string;
  }>("SELECT * FROM customers WHERE role <> 'customer' ORDER BY CASE role WHEN 'owner' THEN 0 ELSE 1 END, created_at");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-ink/40">Access control</p>
          <h1 className="mt-1 font-display text-[32px]">Staff &amp; roles</h1>
        </div>
        <p className="max-w-sm font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-ink/35">
          Roles are enforced server-side on every admin route and API. MFA enrollment is available in account security.
        </p>
      </div>

      <div className="overflow-x-auto border border-ink/12 bg-white">
        <table className="table-x min-w-[720px]">
          <thead><tr><th>Member</th><th>Role</th><th>MFA</th><th>Since</th></tr></thead>
          <tbody>
            {staff.map((s) => (
              <tr key={s.id}>
                <td>
                  <p className="text-[12px]">{s.first_name} {s.last_name}{s.id === me.id ? <span className="ml-2 font-mono text-[8px] uppercase tracking-[0.1em] text-honey-deep">You</span> : null}</p>
                  <p className="font-mono text-[8px] text-ink/40">{s.email}</p>
                </td>
                <td><RoleSelect customerId={s.id} role={s.role} canEdit={me.role === "owner" && s.id !== me.id} /></td>
                <td>
                  <span className={`font-mono text-[8px] uppercase tracking-[0.1em] ${s.totp_enabled ? "text-honey-deep" : "text-ink/35"}`}>
                    {s.totp_enabled ? "Enrolled" : "Not enrolled"}
                  </span>
                </td>
                <td className="text-[10px] text-ink/45">{formatDate(s.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          ["Owner", "Full access, including staff roles, settings and refunds."],
          ["Administrator", "Products, orders, inventory, content and analytics."],
          ["Inventory / Orders / Support / Marketing", "Scoped access to their own modules only."],
        ].map(([title, text]) => (
          <div key={title} className="border border-ink/12 bg-white p-4">
            <p className="font-display text-[18px]">{title}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-ink/50">{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
