// import React from 'react'
// import { Link, useLocation } from 'react-router-dom'
// import { CheckCircle, Package, ArrowRight } from 'lucide-react'

// function OrderSuccessPage() {
//   const location = useLocation()
//   const { orderId, paymentId } = location.state || {}

//   return (
//     <div className="min-h-screen pt-24 pb-16 bg-background">
//       <div className="container-custom">
//         <div className="max-w-2xl mx-auto text-center">
//           <div className="mb-8">
//             <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
//               <CheckCircle className="w-12 h-12 text-green-600" />
//             </div>
//             <h1 className="text-3xl font-heading font-bold mb-4">Order Placed Successfully!</h1>
//             <p className="text-gray-600 text-lg">
//               Thank you for your purchase. Your order has been confirmed and will be processed shortly.
//             </p>
//           </div>

//           {orderId && (
//             <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
//               <h2 className="text-lg font-semibold mb-4">Order Details</h2>
//               <div className="space-y-2 text-sm">
//                 <div className="flex justify-between">
//                   <span className="text-gray-600">Order ID:</span>
//                   <span className="font-mono">{orderId}</span>
//                 </div>
//                 {paymentId && (
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">Payment ID:</span>
//                     <span className="font-mono">{paymentId}</span>
//                   </div>
//                 )}
//               </div>
//             </div>
//           )}

//           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
//             <div className="bg-white rounded-lg shadow-sm p-6">
//               <Package className="w-8 h-8 text-primary mx-auto mb-4" />
//               <h3 className="font-semibold mb-2">What's Next?</h3>
//               <p className="text-gray-600 text-sm">
//                 We'll send you a confirmation email with tracking details once your order ships.
//               </p>
//             </div>
//             <div className="bg-white rounded-lg shadow-sm p-6">
//               <ArrowRight className="w-8 h-8 text-primary mx-auto mb-4" />
//               <h3 className="font-semibold mb-2">Estimated Delivery</h3>
//               <p className="text-gray-600 text-sm">
//                 Your order will be delivered within 3-5 business days.
//               </p>
//             </div>
//           </div>

//           <div className="space-y-4">
//             <Link to="/products" className="btn btn-primary">
//               Continue Shopping
//             </Link>
//             <div>
//               <Link to="/profile" className="text-primary hover:text-primary/80">
//                 View Order History
//               </Link>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

// export default OrderSuccessPage
// OrderSuccessPage.tsx
import React, { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CheckCircle, Package, ArrowRight, FileDown } from 'lucide-react'

interface OrderItem {
  id: number
  product_name: string
  quantity: number
  price: number
  image: string
}

interface Address {
  street: string
  city: string
  state: string
  zipcode: string
  door_no?: string
  landmark?: string
  phone?: string
}

interface OrderDetails {
  id: number
  payment_id: string
  total_amount: number
  status: string
  created_at: string
  items: OrderItem[]
  shipping_amount?: number
  shipping_address: Address
  billing_address: Address
}

function OrderSuccessPage() {
  const location = useLocation()
  const { orderId } = location.state || {}
  const [order, setOrder] = useState<OrderDetails | null>(null)

  useEffect(() => {
    if (orderId) {
      fetch(`http://localhost/MR_LION/backend/get_order_details.php?order_id=${orderId}`)
        .then(res => res.json())
        .then(data => {
          const mappedOrder: OrderDetails = {
            id: data.id,
            payment_id: data.razorpay_payment_id,
            total_amount: parseFloat(data.total_amount),
            shipping_amount: parseFloat(data.shipping_amount || 0),
            status: data.order_status || 'Confirmed',
            created_at: data.created_at,
            items: data.items.map((item: any) => ({
              id: item.id,
              product_name: item.product_name,
              quantity: item.quantity,
              price: parseFloat(item.unit_price),
              image: item.image
            })),
            shipping_address: {
              street: `${data.address.shipping.door_no}, ${data.address.shipping.street_name}${data.address.shipping.landmark ? ', ' + data.address.shipping.landmark : ''}`,
              city: data.address.shipping.city,
              state: data.address.shipping.state,
              zipcode: data.address.shipping.pin_code
            },
            billing_address: {
              street: `${data.address.billing.door_no}, ${data.address.billing.street_name}${data.address.billing.landmark ? ', ' + data.address.billing.landmark : ''}`,
              city: data.address.billing.city,
              state: data.address.billing.state,
              zipcode: data.address.billing.pin_code
            }
          }

          // Calculate shipping if not provided
          const subtotal = mappedOrder.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
          mappedOrder.shipping_amount = mappedOrder.shipping_amount || (subtotal < 5000 ? 99 : 0)

          setOrder(mappedOrder)
        })
        .catch(err => console.error(err))
    }
  }, [orderId])

  const handleDownloadInvoice = () => {
    if (orderId) {
      window.open(`http://localhost/MR_LION/backend/download_invoice.php?order_id=${orderId}`, '_blank')
    }
  }

  return (
    <div className="min-h-screen pt-24 pb-16 bg-background">
      <div className="container-custom">
        <div className="max-w-3xl mx-auto text-center">
          <div className="mb-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h1 className="text-3xl font-heading font-bold mb-4">
              Order Placed Successfully!
            </h1>
            <p className="text-gray-600 text-lg">
              Thank you for your purchase. Your order has been confirmed.
            </p>
          </div>

          {order && (
            <div className="bg-white rounded-lg shadow-sm p-6 mb-8 text-left">
              <h2 className="text-lg font-semibold mb-4">Order Details</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p><span className="text-gray-600">Order ID:</span> {order.id}</p>
                  <p><span className="text-gray-600">Payment ID:</span> {order.payment_id}</p>
                  <p><span className="text-gray-600">Date:</span> {new Date(order.created_at).toLocaleString()}</p>
                  <p><span className="text-gray-600">Status:</span> {order.status}</p>
                </div>
                <div>
                  <p className="font-semibold mb-2">Shipping Address:</p>
                  <p>{order.shipping_address.street}</p>
                  <p>{order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.zipcode}</p>

                  <p className="font-semibold mb-2 mt-4">Billing Address:</p>
                  <p>{order.billing_address.street}</p>
                  <p>{order.billing_address.city}, {order.billing_address.state} {order.billing_address.zipcode}</p>
                </div>
              </div>

              <h3 className="text-md font-semibold mt-6 mb-3">Items</h3>
              <div className="divide-y border rounded-lg">
                {order.items.map(item => (
                  <div key={item.id} className="flex items-center p-4">
                    <img src={item.image} alt={item.product_name} className="w-16 h-16 rounded mr-4" />
                    <div className="flex-1">
                      <p className="font-medium">{item.product_name}</p>
                      <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-semibold">₹{item.price * item.quantity}</p>
                  </div>
                ))}
              </div>

              <div className="text-right mt-4 space-y-1">
                <p>Shipping: ₹{order.shipping_amount}</p>
                <p className="text-lg font-bold">
                  Total: ₹{order.total_amount + order.shipping_amount}
                </p>
              </div>

              <div className="flex justify-end mt-6">
                <button
                  onClick={handleDownloadInvoice}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
                >
                  <FileDown className="w-5 h-5" /> Download Invoice
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <Package className="w-8 h-8 text-primary mx-auto mb-4" />
              <h3 className="font-semibold mb-2">What's Next?</h3>
              <p className="text-gray-600 text-sm">
                We'll send you a confirmation email with tracking details.
              </p>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <ArrowRight className="w-8 h-8 text-primary mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Estimated Delivery</h3>
              <p className="text-gray-600 text-sm">
                Your order will be delivered within 3-5 business days.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <Link to="/products" className="btn btn-primary">Continue Shopping</Link>
            <Link to="/profile" className="text-primary hover:text-primary/80">View Order History</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderSuccessPage
