import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";
import { sendEmail } from "@/lib/email";
import { PAYMENT_LABEL } from "@/lib/payment";
import { SITE } from "@/lib/site";

// Customer details go into an email, so they are escaped first.
function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const wrap =
  "font-family:Arial,Helvetica,sans-serif;max-width:560px;color:#1c1917;line-height:1.5";
const note =
  "background:#fef3c7;padding:10px 12px;border-radius:6px;margin:16px 0";

export async function sendOrderEmails(orderId: number): Promise<void> {
  try {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: { orderBy: { id: "asc" } } },
    });
    if (!order) return;

    const orderNo = `TPS-${String(order.id).padStart(5, "0")}`;
    const method = PAYMENT_LABEL[order.paymentMethod] ?? order.paymentMethod;
    const total = formatPrice(order.totalPaise);
    const shipping =
      order.shippingPaise === 0 ? "Free" : formatPrice(order.shippingPaise);
    const base = (process.env.SITE_URL ?? "").replace(/\/+$/, "");

    const itemText = order.items
      .map(
        (i) =>
          `- ${i.productName} x ${i.quantity}: ${formatPrice(i.unitPaise * i.quantity)}`,
      )
      .join("\n");
    const itemRows = order.items
      .map(
        (i) =>
          `<tr><td style="padding:4px 12px 4px 0">${esc(i.productName)} × ${i.quantity}</td><td style="padding:4px 0;text-align:right">${formatPrice(i.unitPaise * i.quantity)}</td></tr>`,
      )
      .join("");
    const totalRows =
      `<tr><td style="padding:8px 12px 4px 0;border-top:1px solid #e7e5e4">Delivery</td><td style="padding:8px 0 4px;border-top:1px solid #e7e5e4;text-align:right">${shipping}</td></tr>` +
      `<tr><td style="padding:4px 12px 4px 0"><strong>Total</strong></td><td style="padding:4px 0;text-align:right"><strong>${total}</strong></td></tr>`;

    // 1) Alert for the shop owner
    const owner = process.env.ORDER_NOTIFY_EMAIL;
    if (owner) {
      const adminUrl = base ? `${base}/admin/orders/${order.id}` : "";
      const next =
        order.paymentMethod === "UPI"
          ? "Waiting for the UPI payment. Check your UPI app, and when the money has reached you, set the order to Paid."
          : "Cash on delivery. Confirm the order with the customer, send it, then collect the cash on delivery.";

      await sendEmail({
        to: owner,
        subject: `New order ${orderNo} - ${total} (${method})`,
        text: [
          `New order ${orderNo}`,
          `Total: ${total} (${method})`,
          "",
          `Customer: ${order.customerName}`,
          `Phone: ${order.phone}`,
          `Email: ${order.email}`,
          "",
          "Deliver to:",
          order.addressLine,
          `${order.city}, ${order.state} ${order.pincode}`,
          "",
          "Items:",
          itemText,
          `Delivery: ${shipping}`,
          `Total: ${total}`,
          "",
          `Next step: ${next}`,
          adminUrl ? `Open in admin: ${adminUrl}` : "",
        ].join("\n"),
        html:
          `<div style="${wrap}">` +
          `<h2 style="margin:0 0 4px">New order ${orderNo}</h2>` +
          `<p style="margin:0 0 16px">${total} · ${esc(method)}</p>` +
          `<p><strong>${esc(order.customerName)}</strong><br>Phone: ${esc(order.phone)}<br>Email: ${esc(order.email)}</p>` +
          `<p><strong>Deliver to</strong><br>${esc(order.addressLine)}<br>${esc(order.city)}, ${esc(order.state)} ${esc(order.pincode)}</p>` +
          `<table style="width:100%;border-collapse:collapse">${itemRows}${totalRows}</table>` +
          `<p style="${note}">${esc(next)}</p>` +
          (adminUrl
            ? `<p><a href="${esc(adminUrl)}">Open this order in the admin</a></p>`
            : "") +
          `</div>`,
      });
    }

    // 2) Confirmation for the customer. Needs a verified sending domain,
    //    so it stays off until SEND_CUSTOMER_EMAILS is set to "true".
    if (process.env.SEND_CUSTOMER_EMAILS === "true") {
      const orderUrl = base ? `${base}/order/${order.publicId}` : "";
      const pay =
        order.paymentMethod === "UPI"
          ? `Please pay ${total} to the UPI ID ${SITE.upiId} (payee: ${SITE.upiPayeeName}) and write ${orderNo} in the payment note. We confirm your order once the payment reaches us.`
          : `You pay ${total} in cash when your order is delivered. We will contact you on ${order.phone} to confirm your order.`;

      await sendEmail({
        to: order.email,
        subject: `Your order ${orderNo} - ${SITE.name}`,
        text: [
          `Thank you, ${order.customerName}.`,
          `Your order number is ${orderNo}.`,
          "",
          "Items:",
          itemText,
          `Delivery: ${shipping}`,
          `Total: ${total}`,
          "",
          pay,
          orderUrl ? `View your order: ${orderUrl}` : "",
          "",
          `${SITE.name}`,
        ].join("\n"),
        html:
          `<div style="${wrap}">` +
          `<h2 style="margin:0 0 4px">Thank you, ${esc(order.customerName)}</h2>` +
          `<p style="margin:0 0 16px">Your order number is <strong>${orderNo}</strong>.</p>` +
          `<table style="width:100%;border-collapse:collapse">${itemRows}${totalRows}</table>` +
          `<p style="${note}">${esc(pay)}</p>` +
          (orderUrl
            ? `<p><a href="${esc(orderUrl)}">View your order</a></p>`
            : "") +
          `<p>${esc(SITE.name)}</p>` +
          `</div>`,
      });
    }
  } catch (e) {
    // Never let an email problem affect the order itself
    console.error("sendOrderEmails failed", e);
  }
}