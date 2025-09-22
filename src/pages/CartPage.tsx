import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, Trash2, ArrowLeft } from 'lucide-react'
import { useCart } from '../contexts/CartContext'
import { useAuth } from '../contexts/AuthContext'
import { createPaymentOrder, verifyPayment, OrderItem } from '../services/paymentService'


declare global {
  interface Window {
    Razorpay: any
  }
}

interface Address {
  id: number
  door_no: string
  street_name: string
  landmark: string
  city: string
  district: string
  state: string
  pin_code: string
}

function CartPage() {
  const { cartItems, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCart()
  const { isAuthenticated, user } = useAuth()
  const navigate = useNavigate()

  const [isCheckingOut, setIsCheckingOut] = useState(false)

  // address state
  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddress, setSelectedAddress] = useState<number | null>(null)
  const [showAddressModal, setShowAddressModal] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newAddress, setNewAddress] = useState<Omit<Address, 'id'>>({
    door_no: '',
    street_name: '',
    landmark: '',
    city: '',
    district: '',
    state: '',
    pin_code: '',
  })

  useEffect(() => {
    if (isAuthenticated) {
      fetchAddresses()
    }
  }, [isAuthenticated])

  const fetchAddresses = async () => {
    try {
      const res = await fetch('http://localhost/MR_LION/backend/get_addresses.php', {
        credentials: 'include',
      })
      const data = await res.json()

      if (data.status === 'success') {
        setAddresses(data.addresses)
      } else if (Array.isArray(data)) {
        setAddresses(data)
      } else {
        setAddresses([])
      }
    } catch (err) {
      console.error('Failed to load addresses', err)
      setAddresses([])
    }
  }

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('http://localhost/MR_LION/backend/add_address.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(newAddress),
      })
      const text = await res.text()
      console.log('Raw response add_address:', text)
      const data = JSON.parse(text)

      if (data.success) {
        alert('Address saved!')
        setShowAddForm(false)
        setNewAddress({ door_no: '', street_name: '', landmark: '', city: '', district: '', state: '', pin_code: '' })
        await fetchAddresses()
        if (data.address_id) {
          setSelectedAddress(Number(data.address_id)) // auto-select new address
        }
      } else {
        alert(data.message || 'Failed to add address')
      }
    } catch (err) {
      console.error('Add address error', err)
      alert('Something went wrong')
    }
  }

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    updateQuantity(productId, newQuantity)
  }

  const handleRemoveItem = (productId: string) => {
    removeFromCart(productId)
  }

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })
  }

  const handleCheckout = async () => {
  if (!selectedAddress) {
    setShowAddressModal(true);
    return;
  }

  if (cartItems.length === 0) return alert("Cart is empty!");

  try {
    setIsCheckingOut(true);

    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      alert("Failed to load payment gateway. Please try again.");
      setIsCheckingOut(false);
      return;
    }

    // build order items with name + sku
    let subtotal = 0;
    const orderItems: OrderItem[] = cartItems.map(item => {
      const price = item.product.discountPercentage
        ? item.product.price * (1 - item.product.discountPercentage / 100)
        : item.product.price;
      subtotal += price * item.quantity;
      return {
        product_id: item.product.id,
        product_name: item.product.name,
        product_sku: item.product.sku,
        quantity: item.quantity,
        price,
      };
    });

    const shipping = subtotal > 5000 ? 0 : 99;
    const total = subtotal + shipping;

    const paymentOrder = await createPaymentOrder(total, orderItems);

    const options = {
      key: paymentOrder.key,
      amount: paymentOrder.amount,
      currency: paymentOrder.currency,
      name: "Mr.Lion - Vasanthamaaligai",
      description: "Cart Checkout",
      order_id: paymentOrder.order_id,
      handler: async (response: any) => {
        try {
          const saveOrder = await fetch("http://localhost/MR_LION/backend/save_order_payment.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              amount: paymentOrder.amount / 100,
              currency: paymentOrder.currency,
              order_items: orderItems,
              address_id: selectedAddress
            }),
          }).then(r => r.json());

          if (saveOrder.status !== "success") throw new Error(saveOrder.message);

          clearCart();
          navigate("/order-success", {
            state: {
              orderId: saveOrder.order_id,
              paymentId: response.razorpay_payment_id,
            },
          });
        } catch (e: any) {
          console.error(e);
          alert("Failed to store order/payment.");
        }
      },
      prefill: {
        name: (user as any)?.name || "",
        email: (user as any)?.email || "",
        contact: (user as any)?.phone || "",
      },
      theme: { color: "#CBBD93" },
      modal: {
        ondismiss: function () {
          setIsCheckingOut(false);
        },
      },
    } as any;

    const rzp = new window.Razorpay(options);
    rzp.open();

  } catch (error) {
    console.error("Checkout error:", error);
    alert("Failed to initiate payment. Please try again.");
    setIsCheckingOut(false);
  }
};


  if (cartItems.length === 0) {
    return (
      <div className="pt-24 pb-16">
        <div className="container-custom text-center">
          <ShoppingBag size={64} className="mx-auto text-gray-400 mb-6" />
          <h1 className="text-2xl font-bold mb-4">Your Cart is Empty</h1>
          <Link to="/products" className="btn btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    )
  }

  const subtotal = getCartTotal()
  const shipping = subtotal > 5000 ? 0 : 99
  const total = subtotal + shipping

  return (
    <div className="pt-24 pb-16">
      <div className="container-custom">
        {/* Address Modal */}
        {showAddressModal && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
            <div className="bg-white p-6 rounded-lg max-w-md w-full">
              <h2 className="text-xl font-bold mb-4">Select Shipping Address</h2>

              {addresses.length > 0 ? (
                <ul className="space-y-3">
                  {addresses.map((addr) => (
                    <label key={addr.id} className="block border p-3 rounded cursor-pointer">
                      <input
                        type="radio"
                        name="address"
                        value={addr.id}
                        checked={selectedAddress === addr.id}
                        onChange={() => setSelectedAddress(addr.id)}
                      />{' '}
                      {addr.door_no}, {addr.street_name}, {addr.city}, {addr.state} - {addr.pin_code}
                    </label>
                  ))}
                </ul>
              ) : (
                <p>No saved addresses.</p>
              )}

              {!showAddForm ? (
                <button onClick={() => setShowAddForm(true)} className="text-blue-600 underline mt-3">
                  + Add New Address
                </button>
              ) : (
                <form onSubmit={handleAddAddress} className="space-y-2 mt-3">
                  {['door_no', 'street_name', 'landmark', 'city', 'district', 'state', 'pin_code'].map((f) => (
                    <input
                      key={f}
                      type="text"
                      placeholder={f.replace('_', ' ')}
                      className="form-input w-full"
                      value={(newAddress as any)[f]}
                      onChange={(e) => setNewAddress({ ...newAddress, [f]: e.target.value })}
                      required
                    />
                  ))}
                  <button type="submit" className="btn btn-primary w-full">
                    Save Address
                  </button>
                </form>
              )}

              <div className="mt-4 flex justify-end gap-3">
                <button className="btn btn-secondary" onClick={() => setShowAddressModal(false)}>
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    if (!selectedAddress) return alert('Select address')
                    setShowAddressModal(false)
                    handleCheckout()
                  }}
                >
                  Confirm & Pay
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Breadcrumb */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-primary transition-colors"
          >
            <ArrowLeft size={20} className="mr-2" />
            Continue Shopping
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cart Items */}
          <div className="lg:w-2/3">
            <h1 className="text-2xl font-bold mb-6">Shopping Cart</h1>
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.product.id}
                  className="flex items-center gap-4 bg-white p-4 rounded-lg shadow-sm"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-24 h-24 object-cover rounded-md"
                  />
                  <div className="flex-grow">
                    <h3 className="font-medium">{item.product.name}</h3>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-4">
                        <select
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(item.product.id, parseInt(e.target.value))}
                          className="form-input w-20"
                        >
                          {[...Array(10)].map((_, i) => (
                            <option key={i + 1} value={i + 1}>
                              {i + 1}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => handleRemoveItem(item.product.id)}
                          className="text-red-500 hover:text-red-600"
                          aria-label="Remove item"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                      <div className="text-right">
                        {item.product.discountPercentage > 0 ? (
                          <div>
                            <span className="text-primary font-medium">
                              ₹
                              {(
                                item.product.price *
                                (1 - item.product.discountPercentage / 100) *
                                item.quantity
                              ).toFixed(2)}
                            </span>
                            <span className="text-sm text-gray-400 line-through ml-2">
                              ₹{(item.product.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        ) : (
                          <span className="text-primary font-medium">
                            ₹{(item.product.price * item.quantity).toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:w-1/3">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span>{shipping === 0 ? 'Free' : `₹${shipping.toFixed(2)}`}</span>
                </div>
                {shipping > 0 && (
                  <p className="text-xs text-gray-500">Free shipping on orders above ₹5000</p>
                )}
                <div className="border-t border-gray-200 pt-3">
                  <div className="flex justify-between font-medium">
                    <span>Total</span>
                    <span>₹{total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={handleCheckout}
                disabled={isCheckingOut}
                className="w-full btn btn-primary mt-6"
              >
                {isCheckingOut ? 'Processing...' : 'Proceed to Checkout'}
              </button>
              <p className="text-xs text-gray-500 text-center mt-4">
                Secure checkout powered by Razorpay
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CartPage
