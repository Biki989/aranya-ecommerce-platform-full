import { getCurrentCustomer, can, isStaff, type Customer } from "./auth-server";

export async function staffFor(permission: string): Promise<Customer | null> {
  const customer = await getCurrentCustomer();
  if (!customer || !isStaff(customer.role)) return null;
  if (!can(customer.role, permission)) return null;
  return customer;
}

export function deny(): Response {
  return new Response(JSON.stringify({ ok: false, error: "You do not have permission to do that." }), {
    status: 403,
    headers: { "Content-Type": "application/json" },
  });
}
