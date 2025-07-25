// Mock payment service for pure frontend application

export interface PaymentOrder {
  order_id: string
  amount: number
  currency: string
  key: string
}

export interface OrderItem {
  product_id: string
  quantity: number
  price: number
}

export const createPaymentOrder = async (
  amount: number,
  items: OrderItem[]
): Promise<PaymentOrder> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Mock payment order creation
  const orderId = `order_${Date.now()}`;
  
  return {
    order_id: orderId,
    amount: amount * 100, // Convert to paise
    currency: 'INR',
    key: 'rzp_test_demo_key'
  };
};

export const verifyPayment = async (
  razorpay_order_id: string,
  razorpay_payment_id: string,
  razorpay_signature: string
): Promise<void> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // Mock payment verification (always successful in demo)
  console.log('Payment verified successfully:', {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature
  });
};

export const getUserOrders = async () => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 600));
  
  // Return mock orders
  return [
    {
      id: '1',
      order_number: 'ORD-2024-001',
      status: 'delivered',
      payment_status: 'paid',
      total_amount: 2499,
      created_at: '2024-01-15T10:30:00Z',
      order_items: [
        {
          id: '1',
          product_name: 'Premium Non-Stick Frying Pan',
          quantity: 1,
          unit_price: 2499,
          total_price: 2499
        }
      ]
    },
    {
      id: '2',
      order_number: 'ORD-2024-002',
      status: 'shipped',
      payment_status: 'paid',
      total_amount: 8999,
      created_at: '2024-01-20T14:15:00Z',
      order_items: [
        {
          id: '2',
          product_name: 'Stainless Steel Cookware Set',
          quantity: 1,
          unit_price: 8999,
          total_price: 8999
        }
      ]
    }
  ];
};