import { cookies } from "next/headers";
import { getDb, one, nowIso } from "./db";
import { hashPassword, newToken, sha256, verifyPassword } from "./auth";
import { createCart } from "./cart";

export const SESSION_COOKIE = "aranya_session";
export const CART_COOKIE = "aranya_cart";
const SESSION_DAYS = 30;

export type Customer = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: string;
  totpEnabled: boolean;
  createdAt: string;
};

type CustomerRow = {
  id: string;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  phone: string;
  role: string;
  totp_enabled: number;
  created_at: string;
};

function mapCustomer(r: CustomerRow): Customer {
  return {
    id: r.id,
    email: r.email,
    firstName: r.first_name,
    lastName: r.last_name,
    phone: r.phone,
    role: r.role,
    totpEnabled: !!r.totp_enabled,
    createdAt: r.created_at,
  };
}

export async function getCurrentCustomer(): Promise<Customer | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = one<{
    token_hash: string;
    expires_at: string;
    revoked_at: string | null;
    last_seen_at: string;
    customer_id: string;
  }>("SELECT * FROM sessions WHERE token_hash = ?", sha256(token));
  if (!row) return null;
  if (row.revoked_at) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) return null;

  const customer = one<CustomerRow>("SELECT * FROM customers WHERE id = ?", row.customer_id);
  if (!customer) return null;

  // Throttle last-seen writes to once every 10 minutes.
  if (Date.now() - new Date(row.last_seen_at).getTime() > 600000) {
    getDb()
      .prepare("UPDATE sessions SET last_seen_at = ? WHERE token_hash = ?")
      .run(nowIso(), row.token_hash);
  }
  return mapCustomer(customer);
}

export function createSession(customerId: string): string {
  const token = newToken(32);
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_DAYS * 86400000);
  getDb()
    .prepare(
      `INSERT INTO sessions (id, token_hash, customer_id, csrf_secret, created_at, expires_at, last_seen_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(`ses_${sha256(token).slice(0, 16)}`, sha256(token), customerId, newToken(16), now.toISOString(), expires.toISOString(), now.toISOString());
  return token;
}

export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function revokeCurrentSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    getDb()
      .prepare("UPDATE sessions SET revoked_at = ? WHERE token_hash = ?")
      .run(nowIso(), sha256(token));
  }
  await clearSessionCookie();
}

export async function revokeAllSessions(customerId: string, exceptToken?: string) {
  if (exceptToken) {
    getDb()
      .prepare("UPDATE sessions SET revoked_at = ? WHERE customer_id = ? AND token_hash <> ?")
      .run(nowIso(), customerId, sha256(exceptToken));
  } else {
    getDb().prepare("UPDATE sessions SET revoked_at = ? WHERE customer_id = ?").run(nowIso(), customerId);
  }
}

export function findCustomerByEmail(email: string): Customer | null {
  const row = one<CustomerRow>("SELECT * FROM customers WHERE email = ?", email.toLowerCase());
  return row ? mapCustomer(row) : null;
}

export function verifyCredentials(email: string, password: string): Customer | null {
  const row = one<CustomerRow>("SELECT * FROM customers WHERE email = ?", email.toLowerCase());
  if (!row) {
    // Equalise timing between unknown and known accounts.
    verifyPassword(password, "scrypt$00000000000000000000000000000000$" + "0".repeat(128));
    return null;
  }
  if (!verifyPassword(password, row.password_hash)) return null;
  return mapCustomer(row);
}

export function registerCustomer(input: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}): { ok: true; customer: Customer } | { ok: false; error: string } {
  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, error: "Enter a valid email address." };
  if (input.password.length < 8 || !/[A-Za-z]/.test(input.password) || !/\d/.test(input.password)) {
    return { ok: false, error: "Password must be at least 8 characters and include a letter and a number." };
  }
  if (findCustomerByEmail(email)) return { ok: false, error: "An account with this email already exists." };
  const id = `cus_${sha256(email).slice(0, 12)}`;
  getDb()
    .prepare(
      `INSERT INTO customers (id, email, password_hash, first_name, last_name, phone, role, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'customer', ?)`
    )
    .run(id, email, hashPassword(input.password), input.firstName.trim(), input.lastName.trim(), input.phone?.trim() ?? "", nowIso());
  return { ok: true, customer: findCustomerByEmail(email)! };
}

export type StaffRole = "owner" | "admin" | "inventory" | "orders" | "support" | "marketing";

export const ROLE_LABELS: Record<string, string> = {
  owner: "Owner",
  admin: "Administrator",
  inventory: "Inventory manager",
  orders: "Order manager",
  support: "Customer support",
  marketing: "Marketing",
  customer: "Customer",
};

export function isStaff(role: string): boolean {
  return ["owner", "admin", "inventory", "orders", "support", "marketing"].includes(role);
}

export function can(role: string, permission: string): boolean {
  const matrix: Record<string, string[]> = {
    owner: ["*"],
    admin: ["products", "orders", "inventory", "content", "customers", "returns", "analytics", "staff", "settings"],
    inventory: ["products", "inventory"],
    orders: ["orders", "returns"],
    support: ["orders", "customers", "returns", "support"],
    marketing: ["content", "analytics"],
    customer: [],
  };
  const perms = matrix[role] ?? [];
  return perms.includes("*") || perms.includes(permission);
}

export async function requireStaff(...permissions: string[]): Promise<Customer | null> {
  const customer = await getCurrentCustomer();
  if (!customer || !isStaff(customer.role)) return null;
  if (!permissions.every((p) => can(customer.role, p))) return null;
  return customer;
}

export async function getCartId(): Promise<string | null> {
  const store = await cookies();
  return store.get(CART_COOKIE)?.value ?? null;
}

export async function ensureCartId(customerId?: string | null): Promise<string> {
  const store = await cookies();
  const existing = store.get(CART_COOKIE)?.value;
  if (existing) {
    const row = one<{ id: string; customer_id: string | null }>("SELECT id, customer_id FROM carts WHERE id = ?", existing);
    if (row) {
      if (customerId && !row.customer_id) {
        getDb().prepare("UPDATE carts SET customer_id = ? WHERE id = ?").run(customerId, existing);
      }
      return existing;
    }
  }
  const id = createCart(customerId ?? null);
  store.set(CART_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 90 * 86400,
  });
  return id;
}
