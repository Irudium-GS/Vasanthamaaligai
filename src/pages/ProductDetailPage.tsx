// // src/pages/ProductDetailPage.tsx
// import { useState, useEffect } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import { Product } from "../types";
// import { getProductById } from "../services/productService";
// import { useAuth } from "../contexts/AuthContext";
// import { useCart } from "../contexts/CartContext";
// import { useWishlist } from "../contexts/WishlistContext";
// import { createPaymentOrder, verifyPayment, OrderItem } from "../services/paymentService";
// import { ArrowLeft, ShoppingCart, Heart, Star } from "lucide-react";
// import Loading from "../components/ui/Loading";

// declare global {
//   interface Window {
//     Razorpay: any;
//   }
// }

// function ProductDetailPage() {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const { user, isAuthenticated, isLoading } = useAuth();
//   const { addToCart } = useCart();
//   const { addToWishlist, isInWishlist, isLoaded, refreshWishlist } = useWishlist();

//   const [product, setProduct] = useState<Product | null>(null);
//   const [quantity, setQuantity] = useState(1);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [isPaying, setIsPaying] = useState(false);

//   useEffect(() => {
//     const fetchProduct = async () => {
//       try {
//         if (!id) throw new Error("Missing product ID");
//         const data = await getProductById(id);
//         if (!data) throw new Error("Product not found");
//         setProduct(data);
//       } catch (err) {
//         setError(err instanceof Error ? err.message : "Failed to load product");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchProduct();
//   }, [id]);

//   useEffect(() => {
//     if (isAuthenticated && isLoaded) {
//       refreshWishlist();
//     }
//   }, [isAuthenticated, isLoaded, refreshWishlist]);

//   const loadRazorpayScript = () => {
//     return new Promise((resolve) => {
//       const script = document.createElement("script");
//       script.src = "https://checkout.razorpay.com/v1/checkout.js";
//       script.onload = () => resolve(true);
//       script.onerror = () => resolve(false);
//       document.body.appendChild(script);
//     });
//   };

//   // ✅ Buy Now → real Razorpay flow like CartPage
//   const handleBuyNow = async () => {
//     if (!product) return alert("Product not found");
//     if (!isAuthenticated || !user) return alert("Please login to proceed");

//     try {
//       setIsPaying(true);

//       const scriptLoaded = await loadRazorpayScript();
//       if (!scriptLoaded) {
//         alert("Failed to load payment gateway. Please try again.");
//         setIsPaying(false);
//         return;
//       }

//       const finalPrice =
//         product.discountPercentage > 0
//           ? product.price * (1 - product.discountPercentage / 100)
//           : product.price;

//       const orderItems: OrderItem[] = [
//         { product_id: product.id, quantity, price: finalPrice },
//       ];

//       const total = finalPrice * quantity;
//       const paymentOrder = await createPaymentOrder(total, orderItems);

//       const options = {
//         key: paymentOrder.key,
//         amount: paymentOrder.amount,
//         currency: paymentOrder.currency,
//         name: "Mr.Lion - Shop",
//         description: `Buy Now: ${product.name}`,
//         order_id: paymentOrder.order_id,
//         handler: async function (response: any) {
//           try {
//             await verifyPayment(
//               response.razorpay_order_id,
//               response.razorpay_payment_id,
//               response.razorpay_signature
//             );
//             navigate("/order-success", {
//               state: {
//                 orderId: response.razorpay_order_id,
//                 paymentId: response.razorpay_payment_id,
//               },
//             });
//           } catch (err) {
//             console.error("Payment verification failed:", err);
//             alert("Payment verification failed. Please contact support.");
//           }
//         },
//         prefill: {
//           name: user?.name || "",
//           email: user?.email || "",
//           contact: (user as any)?.phone || "", // cast to avoid missing property on User type
//         },
//         theme: { color: "#CBBD93" },
//         modal: {
//           onDismiss: function () {
//             setIsPaying(false);
//           },
//         },
//       };

//       const rzp = new window.Razorpay(options);
//       rzp.open();
//     } catch (error) {
//       console.error("Buy Now error:", error);
//       alert("Failed to initiate payment. Please try again.");
//       setIsPaying(false);
//     }
//   };

//   const handleAddToCart = () => {
//     if (!isAuthenticated || !user) return alert("Please login to add to cart");
//     if (product) {
//       addToCart(product, quantity);
//       alert("Added to cart");
//     }
//   };

//   const handleAddToWishlist = () => {
//     if (!isAuthenticated || !user) return alert("Please login to add to wishlist");
//     if (product) addToWishlist(product);
//   };

//   if (loading || isLoading) return <Loading />;

//   if (error || !product) {
//     return (
//       <div className="container-custom py-16 text-center">
//         <h2 className="text-2xl font-bold mb-4">Error</h2>
//         <p className="text-gray-600 mb-6">{error || "Product not found"}</p>
//         <button onClick={() => navigate("/products")} className="btn btn-primary">
//           Back to Products
//         </button>
//       </div>
//     );
//   }

//   return (
//     <div className="pt-24 pb-16">
//       <div className="container-custom">
//                 <div className="mb-8">
//           <button
//             onClick={() => navigate("/products")}
//             className="flex items-center text-gray-600 hover:text-primary transition-colors"
//           >
//             <ArrowLeft size={20} className="mr-2" />
//             Back to Products
//           </button>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//           {/* Image */}
//           <div className="relative">
//             <img
//               src={product.image}
//               alt={product.name}
//               className="w-full rounded-lg shadow-lg object-cover"
//             />
//             {product.discountPercentage > 0 && (
//               <div className="absolute top-4 right-4 bg-accent text-white px-3 py-1 rounded-full text-sm font-medium">
//                 {product.discountPercentage}% OFF
//               </div>
//             )}
//           </div>

//           {/* Info */}
//           <div>
//             <h1 className="text-3xl font-bold mb-4">{product.name}</h1>

//             {/* Rating */}
//             <div className="flex items-center mb-4">
//               <div className="flex text-yellow-500">
//                 {[...Array(5)].map((_, i) => (
//                   <Star
//                     key={i}
//                     size={20}
//                     fill={
//                       i < Math.floor(product.rating)
//                         ? "currentColor"
//                         : "none"
//                     }
//                     className={
//                       i < Math.floor(product.rating)
//                         ? ""
//                         : "text-gray-300"
//                     }
//                   />
//                 ))}
//               </div>
//               <span className="ml-2 text-gray-600">
//                 ({product.ratingCount} reviews)
//               </span>
//             </div>

//             {/* Price */}
//             <div className="mb-6">
//               {product.discountPercentage > 0 ? (
//                 <div className="flex items-center gap-3">
//                   <span className="text-2xl font-bold text-primary">
//                     ₹
//                     {(
//                       product.price *
//                       (1 - product.discountPercentage / 100)
//                     ).toFixed(2)}
//                   </span>
//                   <span className="text-lg text-gray-400 line-through">
//                     ₹{product.price.toFixed(2)}
//                   </span>
//                 </div>
//               ) : (
//                 <span className="text-2xl font-bold text-primary">
//                   ₹{product.price.toFixed(2)}
//                 </span>
//               )}
//             </div>

//             {/* Description */}
//             <p className="text-gray-600 mb-6">{product.description}</p>

//             {/* Features */}
//             {product.features?.length > 0 && (
//               <div className="mb-6">
//                 <h3 className="font-medium mb-2">Key Features:</h3>
//                 <ul className="list-disc list-inside text-gray-600 space-y-1">
//                   {product.features.map((feature, index) => (
//                     <li key={index}>{feature}</li>
//                   ))}
//                 </ul>
//               </div>
//             )}

//             {/* Stock */}
//             <div className="mb-6">
//               <p
//                 className={`text-sm ${
//                   product.stock > 0
//                     ? "text-green-600"
//                     : "text-red-600"
//                 }`}
//               >
//                 {product.stock > 0
//                   ? `${product.stock} units in stock`
//                   : "Out of stock"}
//               </p>
//             </div>

//         {/* Actions */}
//         <div className="flex flex-wrap items-center gap-4">
//           <select
//             value={quantity}
//             onChange={(e) => setQuantity(Number(e.target.value))}
//             className="form-input w-24"
//             disabled={product.stock === 0}
//           >
//             {[...Array(Math.min(10, product.stock))].map((_, i) => (
//               <option key={i + 1} value={i + 1}>
//                 {i + 1}
//               </option>
//             ))}
//           </select>

//           <button
//             onClick={handleAddToCart}
//             className="btn btn-primary flex items-center gap-2"
//             disabled={product.stock === 0}
//           >
//             <ShoppingCart size={18} />
//             Add to Cart
//           </button>

//           <button
//             onClick={handleBuyNow}
//             className="btn btn-success flex items-center gap-2"
//             disabled={product.stock === 0 || isPaying}
//           >
//             🚀 Buy Now
//           </button>

//           <button
//             onClick={handleAddToWishlist}
//             className="btn btn-outline flex items-center gap-2"
//           >
//             <Heart
//               size={20}
//               fill={isLoaded && isInWishlist(product.id) ? "currentColor" : "none"}
//               stroke="currentColor"
//               className={isLoaded && isInWishlist(product.id) ? "text-red-500" : ""}
//             />
//             Wishlist
//           </button>
//         </div>
//       </div>
//     </div>
//   </div>
// </div>
//   );
// }

// export default ProductDetailPage;

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Product } from "../types";
import { getProductById, getProductsByCategory } from "../services/productService";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { useWishlist } from "../contexts/WishlistContext";
import { createPaymentOrder, verifyPayment, OrderItem } from "../services/paymentService";
import { ArrowLeft, ShoppingCart, Heart, Star } from "lucide-react";
import Loading from "../components/ui/Loading";
import { useLocation } from "react-router-dom";
declare global {
  interface Window {
    Razorpay: any;
  }
}

// --- lightweight API helpers for reviews ---
async function fetchReviews(productId: string) {
  const res = await fetch(`http://localhost/MR_LION/backend/get_product_reviews.php?product_id=${productId}`, {
    credentials: "include",
  });
  if (!res.ok) return { summary: { avg: 0, total: 0, breakdown: [0, 0, 0, 0, 0] }, reviews: [] };
  return res.json();
}

async function submitReview(params: {
  product_id: string;
  rating: number;
  title: string;
  comment: string;
}) {
  const res = await fetch("http://localhost/MR_LION/backend/add_product_review.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error("Failed to save review");
  return res.json();
}

function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading } = useAuth();
  const { addToCart } = useCart();
  const location = useLocation();
const { addToWishlist, removeFromWishlist, isInWishlist, isLoaded, refreshWishlist } = useWishlist();

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);

  // Technical/extra data (optional fields pulled from backend if present)
  const [techDetails, setTechDetails] = useState<Record<string, string>>({});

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
  // Reviews
  const [reviewSummary, setReviewSummary] = useState<{ avg: number; total: number; breakdown: number[] }>({ avg: 0, total: 0, breakdown: [0, 0, 0, 0, 0] });
  const [reviews, setReviews] = useState<Array<{ id: string; name: string; rating: number; title?: string; comment?: string; created_at?: string }>>([]);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: "", comment: "" });

  // Related products
  const [related, setRelated] = useState<Product[]>([]);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        if (!id) throw new Error("Missing product ID");
        const data = await getProductById(id);
        if (!data) throw new Error("Product not found");
        setProduct(data);
        // try optional extra details if your API returns them on product
        // @ts-ignore
  // ✅ Set technical details from backend fields
      setTechDetails({
  Name: data.name,
  Category: data.category || "Uncategorized",
  "Short Description": data.short_description,
  Dimensions:
    data.dimensions.length && data.dimensions.width && data.dimensions.height
      ? `${data.dimensions.length} × ${data.dimensions.width} × ${data.dimensions.height}`
      : "N/A",
  Weight: data.weight ? `${data.weight} kg` : "N/A",
});
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load product");
    } finally {
      setLoading(false);
    }
  };

  fetchProduct();
}, [id]);

  // Fetch user's wishlist when authenticated
  useEffect(() => {
    if (isAuthenticated) refreshWishlist();
  }, [isAuthenticated]);

  const handleWishlistToggle = () => {
    if (!isAuthenticated || !user) {
      // redirect to login if not logged in
      return navigate("/login", { state: { from: location.pathname } });
    }

    if (!product) return;

    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id); // remove if already in wishlist
    } else {
      addToWishlist(product); // add if not in wishlist
    }

    refreshWishlist(); // update state immediately
  };
  // Fetch reviews + related once product is present
useEffect(() => {
  const fetchProduct = async () => {
    try {
      if (!id) throw new Error("Missing product ID");
      const data = await getProductById(id);
      console.log("Fetched product:", data); // ✅ Debug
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
useEffect(() => {
  if (!product?.id) return;

  fetch(`http://localhost/MR_LION/backend/get_product_reviews.php?product_id=${product.id}`, {
    credentials: "include",
  })
    .then(res => res.json())
    .then(data => {
      console.log('Fetched reviews:', data.reviews); // <- check here
      setReviews(data.reviews || []);
    })
    .catch(err => console.error(err));
}, [product?.id]);


const totalReviews = reviews.length;

// Average rating
const avgRating =
  totalReviews > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
    : 0;

// Count reviews per star (1-5)
const breakdown = [0, 0, 0, 0, 0];
reviews.forEach(r => {
  if (r.rating >= 1 && r.rating <= 5) {
    breakdown[r.rating - 1]++;
  }
});

// Convert count to percentage
const pct = (count: number) => (totalReviews ? Math.round((count / totalReviews) * 100) : 0);


const handleAddAddress = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    const res = await fetch("http://localhost/MR_LION/backend/add_address.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(newAddress),
    });

    const text = await res.text(); // 🔍 get raw response
    console.log("Raw response from PHP:", text);

    const data = JSON.parse(text);

    if (data.success) {
      alert("Address saved!");
      setShowAddForm(false);
      setNewAddress({ door_no: "", street_name: "", landmark: "", city: "", district: "", state: "", pin_code: "" });
      fetchAddresses();
    } else {
      alert(data.message || "Failed to add address");
    }
  } catch (err) {
    console.error("Add address error:", err);
    alert("Something went wrong while saving address.");
  }
};


    const openAddressModal = () => {
    if (!isAuthenticated || !user) return navigate("/login", { state: { from: location.pathname } });
    fetchAddresses();
    setShowAddressModal(true);
  };

const handleBuyNow = async (addressId: number) => {
  if (!product) return alert("Product not found");
  if (!isAuthenticated || !user) return navigate("/login", { state: { from: location.pathname } });

  try {
    setIsPaying(true);

    // 1️⃣ Load Razorpay script
    const scriptLoaded = (await loadRazorpayScript()) as boolean;
    if (!scriptLoaded) {
      alert("Failed to load payment gateway. Please try again.");
      setIsPaying(false);
      return;
    }

    // 2️⃣ Calculate total
    const finalPrice =
      product.discountPercentage > 0
        ? product.price * (1 - product.discountPercentage / 100)
        : product.price;

    const subtotal = finalPrice * quantity;
    const shipping = subtotal > 5000 ? 0 : 99;
    const total = subtotal + shipping;

    const orderItems: OrderItem[] = [
      { product_id: product.id, quantity, price: finalPrice },
    ];

    // 3️⃣ Create order on backend (get Razorpay order id & key)
    const paymentOrder = await createPaymentOrder(total, orderItems);

    // 4️⃣ Razorpay options
    const options = {
      key: paymentOrder.key,
      amount: paymentOrder.amount,
      currency: paymentOrder.currency,
      name: "Mr.Lion - Vasanthamaaligai",
      description: `Buy Now: ${product.name}`,
      order_id: paymentOrder.order_id, // optional in test mode
      handler: async (response: any) => {
        try {
          // 5️⃣ Store order & payment in DB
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
  product_id: product.id,
  product_name: product.name,   // ✅ Add this
  product_sku: product.sku,     // ✅ Add this (or any unique identifier)
  quantity,
  address_id: addressId
}),
          }).then(r => r.json());

          if (saveOrder.status !== "success") throw new Error(saveOrder.message);

          // 6️⃣ Redirect to success page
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
          setIsPaying(false);
        },
      },
    } as any;

    // 7️⃣ Open Razorpay checkout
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
  

  const openReviewForm = () => {
    if (!isAuthenticated) return navigate("/login", { state: { from: location.pathname } });
    setShowReviewForm(true);
  };

  const saveReview = async () => {
    if (!product) return;
    try {
      await submitReview({
        product_id: product.id,
        rating: reviewForm.rating,
        title: reviewForm.title,
        comment: reviewForm.comment,
      });
      setShowReviewForm(false);
      setReviewForm({ rating: 5, title: "", comment: "" });
      const r = await fetchReviews(product.id);
      if (r?.summary) setReviewSummary(r.summary);
      if (r?.reviews) setReviews(r.reviews);
    } catch (e) {
      alert("Failed to submit review. Please try again.");
    }
  };

  if (loading || isLoading) return <Loading />;

  if (error || !product) {
    return (
      <div className="container-custom py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Error</h2>
        <p className="text-gray-600 mb-6">{error || "Product not found"}</p>
        <button onClick={() => navigate("/products")} className="btn btn-primary">
          Back to Products
        </button>
      </div>
    );
  }

  const displayPrice =
    product.discountPercentage > 0
      ? product.price * (1 - product.discountPercentage / 100)
      : product.price;

  const StarRow = ({ count }: { count: number }) => (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={16} className={i < count ? "text-yellow-500 fill-yellow-500" : "text-gray-300"} />
      ))}
    </div>
  );



  return (
    <div className="pt-24 pb-16">
      <div className="container-custom">
        {/* Back */}
        <div className="mb-8">
          <button onClick={() => navigate("/products")} className="flex items-center text-gray-600 hover:text-primary transition-colors">
            <ArrowLeft size={20} className="mr-2" /> Back to Products
          </button>
        </div>

        {/* Top grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Left: Image */}
          <div>
            <div className="relative rounded-xl overflow-hidden shadow-lg">
              <img src={product.image} alt={product.name} className="w-full object-cover" />
              {product.discountPercentage > 0 && (
                <div className="absolute top-4 right-4 bg-accent text-white px-3 py-1 rounded-full text-sm font-medium">
                  {product.discountPercentage}% OFF
                </div>
              )}
            </div>

            {/* Technical Details / Description area under image */}
            <div className="mt-10 grid grid-cols-1 xl:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold mb-3">Technical Details</h3>
                <div className="border rounded-lg divide-y">
                  {Object.keys(techDetails).length === 0 && (
                    <div className="p-3 text-sm text-gray-500">No technical details available.</div>
                  )}
                  {Object.entries(techDetails).map(([k, v]) => (
                    <div key={k} className="flex justify-between p-3 text-sm">
                      <span className="text-gray-500 mr-6">{k}</span>
                      <span className="font-medium text-gray-800 text-right">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Product description</h3>
                <p className="text-gray-700 leading-relaxed border rounded-lg p-4">
                  {product.description || product.short_description || "No description provided."}
                </p>

                {product.features?.length ? (
                  <div className="mt-4">
                    <h4 className="font-semibold mb-2">What is in the box?</h4>
                    <ul className="list-disc list-inside text-gray-700 space-y-1">
                      {product.features.map((f, i) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Right: Summary / Actions */}
          <aside>
            <h1 className="text-3xl font-bold mb-2">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-3">
              <StarRow count={Math.round(product.rating || reviewSummary.avg)} />
              <span className="text-sm text-gray-600">{totalReviews} ratings</span>
              <button onClick={openReviewForm} className="text-primary text-sm hover:underline">Write a review</button>
            </div>

            {/* Price */}
            <div className="mb-4">
              {product.discountPercentage > 0 ? (
                <div className="flex items-end gap-3">
                  <span className="text-3xl font-bold text-primary">₹{displayPrice.toFixed(2)}</span>
                  <span className="text-lg text-gray-400 line-through">₹{product.price.toFixed(2)}</span>
                </div>
              ) : (
                <span className="text-3xl font-bold text-primary">₹{product.price.toFixed(2)}</span>
              )}
            </div>
            <div className="mb-4 text-sm text-gray-600">
              Delivery Fee: {displayPrice * quantity > 5000 ? "FREE" : "₹99"}
            </div>




            {/* Stock */}
            <p className={`mb-4 text-sm ${product.stock > 0 ? "text-green-600" : "text-red-600"}`}>
              {product.stock > 0 ? `${product.stock} units in stock` : "Out of stock"}
            </p>

            {/* Quantity + Actions */}
            <div className="flex items-center gap-3 mb-6">
              <select
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="form-input w-24"
                disabled={product.stock === 0}
              >
                {[...Array(Math.min(10, product.stock))].map((_, i) => (
                  <option key={i + 1} value={i + 1}>{i + 1}</option>
                ))}
              </select>

              <button onClick={handleAddToCart} className="btn btn-primary flex items-center gap-2" disabled={product.stock === 0}>
                <ShoppingCart size={18} /> Add to Cart
              </button>

              <button
                onClick={openAddressModal}
                className="px-6 py-3 rounded-lg shadow-md bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold transition-transform transform hover:scale-105"
                disabled={product.stock === 0 || isPaying}
              >
                🚀 Buy Now
              </button>

 <button
        onClick={handleWishlistToggle}
        className="btn btn-outline flex items-center gap-2"
        disabled={!isLoaded}
      >
        <Heart
          size={20}
          fill={isLoaded && isInWishlist(product.id) ? "currentColor" : "none"}
          stroke="currentColor"
          className={isLoaded && isInWishlist(product.id) ? "text-red-500" : ""}
        />
        {isLoaded && isInWishlist(product.id) ? "In Wishlist" : "Wishlist"}
      </button>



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
  <input type="text" placeholder="Door No" className="form-input w-full"
    value={newAddress.door_no}
    onChange={(e) => setNewAddress({ ...newAddress, door_no: e.target.value })} />
  <input type="text" placeholder="Street Name" className="form-input w-full"
    value={newAddress.street_name}
    onChange={(e) => setNewAddress({ ...newAddress, street_name: e.target.value })} />
  <input type="text" placeholder="Landmark" className="form-input w-full"
    value={newAddress.landmark}
    onChange={(e) => setNewAddress({ ...newAddress, landmark: e.target.value })} />
  <input type="text" placeholder="City" className="form-input w-full"
    value={newAddress.city}
    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} />
  <input type="text" placeholder="District" className="form-input w-full"
    value={newAddress.district}
    onChange={(e) => setNewAddress({ ...newAddress, district: e.target.value })} />
  <input type="text" placeholder="State" className="form-input w-full"
    value={newAddress.state}
    onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} />
  <input type="text" placeholder="Pin Code" className="form-input w-full"
    value={newAddress.pin_code}
    onChange={(e) => setNewAddress({ ...newAddress, pin_code: e.target.value })} />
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

                {/* Short description */}
                <p className="text-gray-700 mb-4">{product.short_description || product.description}</p>
            {/* Shipping/Returns quick info */}
            <div className="rounded-xl border p-4 text-sm text-gray-600 space-y-2">
              <p>✅ Free shipping on orders over ₹5,000</p>
              <p>↩️ 7‑day return policy</p>
              <p>🛡️ 1‑year limited warranty (if applicable)</p>
            </div>
          </aside>
        </div>

        {/* Reviews block */}
        <div className="mt-14">
          <h2 className="text-2xl font-bold mb-4">Customer reviews</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-1 flex flex-col items-center border rounded-lg p-6">
           <div className="text-5xl font-bold">{avgRating.toFixed(1)}</div>
<StarRow count={Math.round(avgRating)} />
<div className="text-sm text-gray-600 mt-1">{totalReviews} global ratings</div>
              <button onClick={openReviewForm} className="btn btn-primary mt-4">Write a product review</button>
            </div>

            <div className="md:col-span-2 grid grid-rows-5 gap-3">
{[5,4,3,2,1].map(s => {
  const i = s - 1; // 5 star → index 4, 1 star → index 0
  const percent = pct(breakdown[i] || 0);
  return (
    <div key={s} className="flex items-center gap-3">
      <span className="w-10 text-sm">{s} star</span>
      <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden">
        <div className="h-full bg-yellow-400" style={{ width: `${percent}%` }} />
      </div>
      <span className="w-12 text-right text-sm text-gray-600">{percent}%</span>
    </div>
  );
})}


              <p className="text-sm text-gray-600 mt-2">How are ratings calculated?</p>
              <p className="text-sm text-gray-600">Share your thoughts with other customers. <button onClick={openReviewForm} className="text-primary hover:underline">Write a product review</button></p>
            </div>
          </div>

          {/* Reviews list */}
      {reviews?.length ? (
  <div className="mt-8 space-y-6">
    {reviews.map((rv) => (
      <div key={rv.id} className="border rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="font-semibold">{rv.user_name || "Customer"}</div>
          <StarRow count={rv.rating} />
        </div>
        {rv.title && <div className="mt-1 font-medium">{rv.title}</div>}
        {rv.comment && <p className="text-gray-700 mt-2">{rv.comment}</p>}
        {rv.created_at && (
          <div className="text-xs text-gray-400 mt-2">
            {new Date(rv.created_at).toLocaleString()}
          </div>
        )}
      </div>
    ))}
  </div>
) : <p className="mt-4 text-gray-500">No reviews yet.</p>}
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold mb-4">Products related to this item</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-5">
              {related.map((p) => (
                <button key={p.id} onClick={() => navigate(`/products/${p.id}`)} className="text-left border rounded-xl hover:shadow-md transition overflow-hidden">
                  <img src={p.image} alt={p.name} className="h-36 w-full object-cover" />
                  <div className="p-3">
                    <div className="text-sm font-medium line-clamp-2 min-h-[2.5rem]">{p.name}</div>
                    <div className="text-primary font-semibold mt-1">₹{p.price.toFixed(2)}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Review modal */}
      {showReviewForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowReviewForm(false)}>
          <div className="bg-white w-full max-w-lg rounded-xl p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-xl font-semibold mb-4">Write a product review</h3>
            <div className="mb-4">
              <label className="block text-sm mb-2">Rating</label>
              <select
                className="form-input"
                value={reviewForm.rating}
                onChange={(e) => setReviewForm((f) => ({ ...f, rating: Number(e.target.value) }))}
              >
                {[5,4,3,2,1].map((n) => (
                  <option key={n} value={n}>{n} — {n === 5 ? "Excellent" : n === 4 ? "Good" : n === 3 ? "Average" : n === 2 ? "Poor" : "Terrible"}</option>
                ))}
              </select>
            </div>
            <div className="mb-4">
              <label className="block text-sm mb-2">Title (optional)</label>
              <input className="form-input w-full" value={reviewForm.title} onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="mb-6">
              <label className="block text-sm mb-2">Your review</label>
              <textarea className="form-input w-full h-28" value={reviewForm.comment} onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))} />
            </div>
            <div className="flex justify-end gap-3">
              <button className="btn btn-outline" onClick={() => setShowReviewForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={saveReview}>Submit Review</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductDetailPage;
