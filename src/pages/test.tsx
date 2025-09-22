import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Product } from "../types";
import { getProductById } from "../services/productService";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { useWishlist } from "../contexts/WishlistContext";
import { createPaymentOrder, verifyPayment, OrderItem } from "../services/paymentService";
import { ArrowLeft, ShoppingCart, Heart, Star } from "lucide-react";
import Loading from "../components/ui/Loading";

declare global {
  interface Window {
    Razorpay: any;
  }
}

function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading } = useAuth();
  const { addToCart } = useCart();
  const { addToWishlist, isInWishlist, isLoaded, refreshWishlist } = useWishlist();

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);

  // Addresses
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    door_no: "",
    street_name: "",
    landmark: "",
    city: "",
    district: "",
    state: "",
    pin_code: "",
  });

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        if (!id) throw new Error("Missing product ID");
        const data = await getProductById(id);
        if (!data) throw new Error("Product not found");
        setProduct(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load product");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  useEffect(() => {
    if (isAuthenticated && isLoaded) {
      refreshWishlist();
    }
  }, [isAuthenticated, isLoaded, refreshWishlist]);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  // Fetch saved addresses
  const fetchAddresses = async () => {
    const res = await fetch("http://localhost/MR_LION/backend/get_addresses.php", {
      credentials: "include",
    });
    const data = await res.json();
    setAddresses(data);
  };

  // Add new address
  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("http://localhost/MR_LION/backend/add_address.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(newAddress),
    });
    const data = await res.json();
    if (data.success) {
      setShowAddForm(false);
      setNewAddress({ door_no: "", street_name: "", landmark: "", city: "", district: "", state: "", pin_code: "" });
      fetchAddresses();
    } else {
      alert("Failed to add address");
    }
  };

  const openAddressModal = () => {
    if (!isAuthenticated || !user) return navigate("/login", { state: { from: location.pathname } });
    fetchAddresses();
    setShowAddressModal(true);
  };

  const handleBuyNow = async (addressId: number) => {
    if (!product) return alert("Product not found");

    try {
      setIsPaying(true);
      const scriptLoaded = (await loadRazorpayScript()) as boolean;
      if (!scriptLoaded) {
        alert("Failed to load payment gateway. Please try again.");
        setIsPaying(false);
        return;
      }

      const finalPrice =
        product.discountPercentage > 0
          ? product.price * (1 - product.discountPercentage / 100)
          : product.price;

      const subtotal = finalPrice * quantity;
      const shipping = subtotal > 5000 ? 0 : 99;
      const total = subtotal + shipping;

      const orderItems: OrderItem[] = [{ product_id: product.id, quantity, price: finalPrice }];

      const paymentOrder = await createPaymentOrder(total, orderItems, addressId);

      const options = {
        key: paymentOrder.key,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
        name: "Mr.Lion - Vasanthamaaligai",
        description: `Buy Now: ${product.name}`,
        order_id: paymentOrder.order_id,
        handler: async function (response: any) {
          try {
            await verifyPayment(response.razorpay_order_id, response.razorpay_payment_id, response.razorpay_signature);
            navigate("/order-success", {
              state: { orderId: response.razorpay_order_id, paymentId: response.razorpay_payment_id },
            });
          } catch (err) {
            console.error("Payment verification failed:", err);
            alert("Payment verification failed. Please contact support.");
          }
        },
        prefill: {
          name: (user as any)?.name || "",
          email: (user as any)?.email || "",
          contact: (user as any)?.phone || "",
        },
        theme: { color: "#CBBD93" },
        modal: { ondismiss: function () { setIsPaying(false); } },
      } as any;

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error("Buy Now error:", error);
      alert("Failed to initiate payment. Please try again.");
      setIsPaying(false);
    }
  };

  const handleAddToCart = () => {
    if (!isAuthenticated || !user) return navigate("/login", { state: { from: location.pathname } });
    if (product) {
      addToCart(product, quantity);
      alert("Added to cart");
    }
  };

  if (loading || isLoading) return <Loading />;
  if (error || !product) {
    return <div className="text-center py-16">{error || "Product not found"}</div>;
  }

  const displayPrice =
    product.discountPercentage > 0
      ? product.price * (1 - product.discountPercentage / 100)
      : product.price;

  return (
    <div className="pt-24 pb-16">
      <div className="container-custom">
        {/* Product detail */}
        <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
        <p className="text-xl text-primary">₹{displayPrice.toFixed(2)}</p>
        <p className="text-gray-600">Delivery Fee: {displayPrice * quantity > 5000 ? "FREE" : "₹99"}</p>

        <div className="flex gap-4 mt-4">
          <button onClick={handleAddToCart} className="btn btn-primary">Add to Cart</button>
          <button onClick={openAddressModal} className="btn btn-success">🚀 Buy Now</button>
        </div>
      </div>

      {/* Address Modal */}
      {showAddressModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-lg">
            <h2 className="text-xl font-semibold mb-4">Select Delivery Address</h2>

            {addresses.map((addr) => (
              <label key={addr.id} className="block border p-3 rounded mb-2 cursor-pointer">
                <input
                  type="radio"
                  name="address"
                  value={addr.id}
                  checked={selectedAddress === addr.id}
                  onChange={() => setSelectedAddress(addr.id)}
                />{" "}
                {addr.door_no}, {addr.street_name}, {addr.city}, {addr.state} - {addr.pin_code}
              </label>
            ))}

            {!showAddForm ? (
              <button onClick={() => setShowAddForm(true)} className="text-blue-600 underline mt-2">+ Add New Address</button>
            ) : (
              <form onSubmit={handleAddAddress} className="space-y-2 mt-3">
                <input type="text" placeholder="Door No" className="form-input w-full" value={newAddress.door_no} onChange={(e) => setNewAddress({ ...newAddress, door_no: e.target.value })} />
                <input type="text" placeholder="Street Name" className="form-input w-full" value={newAddress.street_name} onChange={(e) => setNewAddress({ ...newAddress, street_name: e.target.value })} />
                <input type="text" placeholder="Landmark" className="form-input w-full" value={newAddress.landmark} onChange={(e) => setNewAddress({ ...newAddress, landmark: e.target.value })} />
                <input type="text" placeholder="City" className="form-input w-full" value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} />
                <input type="text" placeholder="District" className="form-input w-full" value={newAddress.district} onChange={(e) => setNewAddress({ ...newAddress, district: e.target.value })} />
                <input type="text" placeholder="State" className="form-input w-full" value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} />
                <input type="text" placeholder="Pin Code" className="form-input w-full" value={newAddress.pin_code} onChange={(e) => setNewAddress({ ...newAddress, pin_code: e.target.value })} />
                <button type="submit" className="btn btn-primary w-full">Save Address</button>
              </form>
            )}

            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowAddressModal(false)} className="btn btn-outline">Cancel</button>
              <button
                onClick={() => {
                  if (!selectedAddress) return alert("Select an address");
                  setShowAddressModal(false);
                  handleBuyNow(selectedAddress);
                }}
                className="btn btn-success"
              >
                Proceed to Pay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductDetailPage;
