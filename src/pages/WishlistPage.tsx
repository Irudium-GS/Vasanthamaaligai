import { useWishlist } from '../contexts/WishlistContext';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';

function WishlistPage() {
  const { wishlistItems, removeFromWishlist, isLoaded } = useWishlist();

  if (!isLoaded) {
    return <p className="p-10 text-center">Loading wishlist...</p>;
  }

  if (wishlistItems.length === 0) {
    return (
      <div className="p-10 text-center">
        <p className="text-lg">Your wishlist is empty.</p>
        <Link to="/products" className="btn btn-primary mt-4">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-16 container-custom">
      <h1 className="text-2xl font-bold mb-6">Your Wishlist</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {wishlistItems.map((item) => {
          const product = item.product;

          if (!product) return null; // safeguard

          return (
            <div
              key={item.id}
              className="bg-white p-4 rounded shadow relative group hover:shadow-md transition"
            >
              <button
                onClick={() => removeFromWishlist(product.id)}
                className="absolute top-2 right-2 text-gray-400 hover:text-red-600"
              >
                <X size={18} />
              </button>

              <Link to={`/products/${product.id}`}>
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-40 object-cover rounded mb-2"
                />
                <h2 className="font-semibold text-lg">{product.name}</h2>
                <p className="text-primary font-medium mt-1">₹{product.price}</p>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default WishlistPage;
