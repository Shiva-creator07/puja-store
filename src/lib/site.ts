// Edit these with your real shop details. The policy pages use these values.
export const SITE = {
  name: "The Puja Store",
  short: "TPS",
  phone: "+91 00000 00000",
  email: "hello@example.com",
  dispatchNote: "Quick dispatch",
  address: "Your shop address, City, State, PIN code",
  hours: "Monday to Saturday, 10 AM to 6 PM",
  dispatchTime: "1 to 2 business days",
  deliveryTime: "3 to 7 business days",
  returnDays: 7,

  // Delivery charge in paise (4900 = Rs 49). Use 0 for free delivery on every order.
  shippingFlatPaise: 4900,
  // Orders with a subtotal at or above this get free delivery (49900 = Rs 499).
  // Use 0 if you want to charge everyone.
  freeShippingOverPaise: 49900,

  // Where customers send UPI payments. Replace with your real UPI ID before launch.
  upiId: "yourshop@upi",
  upiPayeeName: "The Puja Store",
};