import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCartId, getCurrentCustomer } from "@/lib/auth-server";
import { getCart } from "@/lib/cart";
import { isRazorpayConfigured } from "@/lib/payments/razorpay";
import { CheckoutForm } from "@/components/store/checkout-form";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your order securely.",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const cartId = await getCartId();
  const cart = cartId ? getCart(cartId) : null;
  if (!cart || cart.lines.length === 0) redirect("/cart");

  const customer = await getCurrentCustomer();

  return (
    <div className="container-x pb-20 pt-10 md:pb-28">
      <header className="border-b border-ink/15 pb-6">
        <p className="eyebrow text-ink/45">Secure checkout</p>
        <h1 className="display-xl mt-2 text-[clamp(40px,6vw,80px)]">
          Nearly <span className="italic text-cobalt">there.</span>
        </h1>
      </header>
      <div className="mt-8">
        <CheckoutForm
          initialEmail={customer?.email}
          razorpayConfigured={isRazorpayConfigured()}
        />
      </div>
    </div>
  );
}
