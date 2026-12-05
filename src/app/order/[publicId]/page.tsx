import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";
import { cldUrl } from "@/lib/images";
import { displayStatus, PAYMENT_LABEL } from "@/lib/payment";
import { SITE } from "@/lib/site";

export const metadata = {
  title: "Your order | The Puja Store (TPS)",
  robots: { index: false, follow: false },
};

type Params = Promise<{ publicId: string }>;

async function OrderDetail({ params }: { params: Params }) {
  const { publicId } = await params;
  const order = await prisma.order.findUnique({
    where: { publicId },
    include: {
      items: {
        orderBy: { id: "asc" },
        include: { product: { select: { imageUrl: true } } },
      },
    },
  });
  if (!order) notFound();

  const orderNo = `TPS-${String(order.id).padStart(5, "0")}`;
  const subtotal = order.items.reduce(
    (sum, i) => sum + i.unitPaise * i.quantity,
    0,
  );
  const upiLink =
    `upi://pay?pa=${encodeURIComponent(SITE.upiId)}` +
    `&pn=${encodeURIComponent(SITE.upiPayeeName)}` +
    `&am=${(order.totalPaise / 100).toFixed(2)}&cu=INR` +
    `&tn=${encodeURIComponent(orderNo)}`;

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-3xl font-bold text-stone-900">Order received</h1>
      <p className="mt-2 text-stone-600">
        Thank you, {order.customerName}. Your order number is{" "}
        <span className="font-semibold text-stone-900">{orderNo}</span>.
      </p>
      <p className="mt-1 text-sm">
        Status:{" "}
        <span className="rounded-full bg-amber-200 px-3 py-0.5 font-medium text-stone-800">
          {displayStatus(order.status, order.paymentMethod)}
        </span>
      </p>

      <ul className="mt-8 divide-y divide-amber-200 rounded-xl border border-amber-200 bg-white">
        {order.items.map((i) => {
          const photo = cldUrl(i.product.imageUrl, 160, 160);
          return (
            <li key={i.id} className="flex items-center gap-4 p-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-amber-100 text-2xl">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photo}
                    alt={i.productName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span aria-hidden="true">🪔</span>
                )}
              </div>
              <span className="min-w-0 flex-1 text-stone-800">
                {i.productName} × {i.quantity}
              </span>
              <span className="font-semibold text-stone-900">
                {formatPrice(i.unitPaise * i.quantity)}
              </span>
            </li>
          );
        })}
        <li className="space-y-2 p-4 text-sm">
          <div className="flex justify-between">
            <span className="text-stone-600">Subtotal</span>
            <span className="font-medium text-stone-900">
              {formatPrice(subtotal)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-600">Delivery</span>
            <span className="font-medium text-stone-900">
              {order.shippingPaise === 0 ? "Free" : formatPrice(order.shippingPaise)}
            </span>
          </div>
        </li>
        <li className="flex justify-between p-4">
          <span className="font-semibold text-stone-900">Total</span>
          <span className="text-xl font-bold text-orange-700">
            {formatPrice(order.totalPaise)}
          </span>
        </li>
      </ul>

      {order.status !== "CANCELLED" && (
        <div className="mt-8 rounded-xl border border-amber-300 bg-amber-100 p-5 text-sm text-stone-800">
          <p className="font-semibold text-stone-900">
            Payment: {PAYMENT_LABEL[order.paymentMethod] ?? order.paymentMethod}
          </p>
          {order.paymentMethod === "COD" ? (
            <p className="mt-2">
              Please keep {formatPrice(order.totalPaise)} ready in cash. You pay
              when your order is delivered. We will contact you on{" "}
              {order.phone} to confirm your order.
            </p>
          ) : order.status === "PENDING" ? (
            <div className="mt-2 space-y-2">
              <p>
                Pay {formatPrice(order.totalPaise)} to this UPI ID and write{" "}
                {orderNo} in the payment note:
              </p>
              <p className="font-mono text-base font-semibold text-stone-900">
                {SITE.upiId}
              </p>
              <p>Payee name: {SITE.upiPayeeName}</p>
              <a
                href={upiLink}
                className="inline-block rounded-lg bg-orange-700 px-4 py-2 font-semibold text-white hover:bg-orange-800"
              >
                Pay with a UPI app
              </a>
              <p className="text-xs text-stone-600">
                We confirm your order once the payment reaches us. The button
                works on a phone that has a UPI app.
              </p>
            </div>
          ) : (
            <p className="mt-2">Payment received. Thank you!</p>
          )}
        </div>
      )}

      <div className="mt-8 rounded-xl border border-amber-200 bg-white p-5 text-sm text-stone-700">
        <p className="font-semibold text-stone-900">Delivering to</p>
        <p className="mt-1">{order.customerName}</p>
        <p>{order.addressLine}</p>
        <p>
          {order.city}, {order.state} {order.pincode}
        </p>
        <p className="mt-2">Mobile: {order.phone}</p>
        <p>Email: {order.email}</p>
      </div>

      <Link
        href="/"
        className="mt-8 inline-block font-medium text-orange-700 underline"
      >
        Continue shopping
      </Link>
    </main>
  );
}

export default function OrderPage({ params }: { params: Params }) {
  return (
    <Suspense
      fallback={<p className="px-6 py-10 text-center text-stone-500">Loading...</p>}
    >
      <OrderDetail params={params} />
    </Suspense>
  );
}