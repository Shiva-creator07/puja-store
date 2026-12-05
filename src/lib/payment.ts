import { STATUS_LABEL } from "@/lib/order-status";

export const PAYMENT_METHODS = ["COD", "UPI"] as const;
export type PaymentMethodValue = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_LABEL: Record<string, string> = {
  COD: "Cash on delivery",
  UPI: "UPI",
};

export function isPaymentMethod(v: string): v is PaymentMethodValue {
  return (PAYMENT_METHODS as readonly string[]).includes(v);
}

// What to call an order's status. A cash-on-delivery order that is still
// "pending" is not waiting for a payment, it is waiting to be sent.
export function displayStatus(status: string, method: string): string {
  if (status === "PENDING" && method === "COD") return "Order placed";
  return STATUS_LABEL[status] ?? status;
}