// src/services/paymentService.ts

export interface PaymentOrder {
  order_id: string;
  amount: number;
  currency: string;
  key: string;
}

export interface OrderItem {
  product_id: string;
  quantity: number;
  price: number;
}

// ✅ Set to false for real Razorpay integration
const USE_MOCK = false;

/**
 * Create Razorpay Order
 */
export const createPaymentOrder = async (
  amount: number,
  items: OrderItem[]
): Promise<PaymentOrder> => {
  // Razorpay wants paise, ensure conversion
  const amountInPaise = Math.round(amount * 100);

  const res = await fetch("http://localhost/MR_LION/backend/create_order.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount: amountInPaise, items }),
  });

  if (!res.ok) throw new Error("Failed to create Razorpay order");
  return await res.json();
};


/**
 * Verify Razorpay Payment
 */
export const verifyPayment = async (
  razorpay_order_id: string,
  razorpay_payment_id: string,
  razorpay_signature: string
): Promise<void> => {
  if (USE_MOCK) {
    // 🔹 Mock Verification
    await new Promise((resolve) => setTimeout(resolve, 800));
    console.log("✅ Mock Payment verified:", {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });
    return;
  } else {
    // 🔹 Real Verification via backend
    const res = await fetch("http://localhost/MR_LION/backend/verify_payment.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
      }),
    });

    const data = await res.json();
    if (!res.ok || data.status !== "success") {
      throw new Error("❌ Payment verification failed");
    }
  }
};

/**
 * Open Razorpay Checkout
 */
export const openRazorpayCheckout = (
  order: PaymentOrder,
  user: { name?: string; email?: string; phone?: string }
) => {
  if (USE_MOCK) {
    console.warn("⚠ Mock mode enabled — skipping Razorpay Checkout");
    alert("✅ Mock payment successful!");
    return;
  }

  const options: any = {
    key: order.key,
    amount: order.amount,
    currency: order.currency,
    name: "MR LION Store",
    description: "Secure Payment",
    order_id: order.order_id,
    handler: function (response: any) {
      console.log("✅ Payment Successful:", response);
      verifyPayment(
        response.razorpay_order_id,
        response.razorpay_payment_id,
        response.razorpay_signature
      )
        .then(() => {
          alert("✅ Payment verified successfully!");
        })
        .catch((err) => {
          console.error("❌ Verification failed:", err);
          alert("❌ Payment verification failed");
        });
    },
    prefill: {
      name: user?.name || "",
      email: user?.email || "",
      contact: user?.phone || "",
    },
    theme: { color: "#3399cc" },
  };

  const rzp = new (window as any).Razorpay(options);
  rzp.on("payment.failed", function (response: any) {
    alert("❌ Payment Failed: " + response.error.description);
  });
  rzp.open();
};

/**
 * Get User Orders
 */
export const getUserOrders = async () => {
  if (USE_MOCK) {
    await new Promise((resolve) => setTimeout(resolve, 600));
    return [
      {
        id: "1",
        order_number: "ORD-2024-001",
        status: "delivered",
        payment_status: "paid",
        total_amount: 2499,
        created_at: "2024-01-15T10:30:00Z",
        order_items: [
          {
            id: "1",
            product_name: "Premium Non-Stick Frying Pan",
            quantity: 1,
            unit_price: 2499,
            total_price: 2499,
          },
        ],
      },
    ];
  } else {
    const res = await fetch("http://localhost/MR_LION/backend/get_orders.php");
    if (!res.ok) throw new Error("❌ Failed to fetch user orders");
    return await res.json();
  }
};
