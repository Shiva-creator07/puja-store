"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart, clearCart, cartTotalPaise } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { cldUrl } from "@/lib/images";
import { INDIAN_STATES } from "@/lib/states";
import { shippingFor } from "@/lib/shipping";
import { SITE, UPI_READY } from "@/lib/site";
import { placeOrder } from "@/app/checkout/actions";

const field =
  "mt-1 w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-stone-900 outline-none focus:border-orange-600";

const optionBox =
  "flex cursor-pointer items-start gap-3 rounded-lg border border-amber-300 bg-white p-4 has-[:checked]:border-orange-600 has-[:checked]:ring-1 has-[:checked]:ring-orange-600";

export default function CheckoutForm() {
  const items = useCart();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (items === null) {
    return <p className="mt-8 text-stone-500">Loading...</p>;
  }

  if (items.length === 0) {
    return (
      <div className="mt-8 rounded-xl border border-amber-200 bg-white p-8 text-center">
        <p className="text-lg text-stone-700">Your cart is empty.</p>
        <Link
          href="/#products"
          className="mt-4 inline-block rounded-lg bg-orange-700 px-6 py-3 font-semibold text-white hover:bg-orange-800"
        >
          Browse products
        </Link>
      </div>
    );
  }

  const subtotal = cartTotalPaise(items);
  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;
  const toFree =
    SITE.freeShippingOverPaise > 0 && shipping > 0
      ? SITE.freeShippingOverPaise - subtotal
      : 0;

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "");
    const payload = {
      customerName: get("customerName"),
      email: get("email"),
      phone: get("phone"),
      addressLine: get("addressLine"),
      city: get("city"),
      state: get("state"),
      pincode: get("pincode"),
      paymentMethod: get("paymentMethod"),
      items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
    };
    setError(null);
    startTransition(async () => {
      const res = await placeOrder(payload);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      router.push(`/order/${res.publicId}`);
      clearCart();
    });
  };

  return (
    <div className="mt-8 grid gap-8 md:grid-cols-3">
      <form onSubmit={onSubmit} className="space-y-4 md:col-span-2">
        <label className="block text-sm font-medium text-stone-700">
          Full name
          <input name="customerName" required maxLength={100} autoComplete="name" className={field} />
        </label>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-medium text-stone-700">
            Email
            <input name="email" type="email" required maxLength={120} autoComplete="email" className={field} />
          </label>
          <label className="block text-sm font-medium text-stone-700">
            Mobile number
            <input name="phone" type="tel" inputMode="numeric" required maxLength={16} autoComplete="tel" placeholder="10-digit mobile" className={field} />
          </label>
        </div>
        <label className="block text-sm font-medium text-stone-700">
          Delivery address
          <textarea name="addressLine" required rows={3} maxLength={300} autoComplete="street-address" placeholder="House no., street, area, landmark" className={field} />
        </label>
        <div className="grid gap-4 md:grid-cols-3">
          <label className="block text-sm font-medium text-stone-700">
            City
            <input name="city" required maxLength={80} autoComplete="address-level2" className={field} />
          </label>
          <label className="block text-sm font-medium text-stone-700">
            State
            <select name="state" required defaultValue="" autoComplete="address-level1" className={field}>
              <option value="" disabled>
                Select state
              </option>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium text-stone-700">
            Pincode
            <input name="pincode" inputMode="numeric" required maxLength={6} autoComplete="postal-code" className={field} />
          </label>
        </div>

        <fieldset className="space-y-3 pt-2">
          <legend className="text-sm font-medium text-stone-700">
            Payment method
          </legend>

          <label className={optionBox}>
            <input
              type="radio"
              name="paymentMethod"
              value="COD"
              defaultChecked
              className="mt-1"
            />
            <span>
              <span className="block font-medium text-stone-900">
                Cash on delivery
              </span>
              <span className="block text-sm text-stone-600">
                Pay in cash when your order arrives. We will call or WhatsApp
                you to confirm.
              </span>
            </span>
          </label>

          {UPI_READY && (
            <label className={optionBox}>
              <input
                type="radio"
                name="paymentMethod"
                value="UPI"
                className="mt-1"
              />
              <span>
                <span className="block font-medium text-stone-900">UPI</span>
                <span className="block text-sm text-stone-600">
                  After you place the order, we show you where to pay. We
                  confirm your order once the payment reaches us.
                </span>
              </span>
            </label>
          )}

          <label className="flex items-start gap-3 rounded-lg border border-stone-200 bg-stone-50 p-4 opacity-60">
            <input type="radio" disabled className="mt-1" />
            <span>
              <span className="block font-medium text-stone-700">
                Card and online payment
              </span>
              <span className="block text-sm text-stone-500">
                Coming soon.
              </span>
            </span>
          </label>
        </fieldset>

        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-orange-700 px-6 py-3 font-semibold text-white hover:bg-orange-800 disabled:opacity-60"
        >
          {pending ? "Placing order..." : "Place order"}
        </button>
      </form>

      <aside className="h-fit rounded-xl border border-amber-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-stone-900">Order summary</h2>
        <ul className="mt-4 space-y-4 text-sm">
          {items.map((i) => {
            const photo = cldUrl(i.imageUrl, 120, 120);
            return (
              <li key={i.productId} className="flex items-center gap-3">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-amber-100 text-xl">
                  {photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photo}
                      alt={i.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span aria-hidden="true">🪔</span>
                  )}
                </div>
                <span className="min-w-0 flex-1 text-stone-700">
                  {i.name} × {i.qty}
                </span>
                <span className="font-medium text-stone-900">
                  {formatPrice(i.pricePaise * i.qty)}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="mt-4 space-y-2 border-t border-amber-200 pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-stone-600">Subtotal</span>
            <span className="font-medium text-stone-900">
              {formatPrice(subtotal)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-600">Delivery</span>
            <span className="font-medium text-stone-900">
              {shipping === 0 ? "Free" : formatPrice(shipping)}
            </span>
          </div>
        </div>

        {toFree > 0 && (
          <p className="mt-3 rounded-lg bg-amber-100 px-3 py-2 text-xs text-orange-800">
            Add {formatPrice(toFree)} more for free delivery.
          </p>
        )}

        <div className="mt-4 flex justify-between border-t border-amber-200 pt-4">
          <span className="font-semibold text-stone-900">Total</span>
          <span className="text-xl font-bold text-orange-700">
            {formatPrice(total)}
          </span>
        </div>
      </aside>
    </div>
  );
}