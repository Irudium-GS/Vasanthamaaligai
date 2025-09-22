import { useEffect, useState } from 'react';
import { Product } from '../types';
import { getAllProducts } from '../services/productService';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useAuth } from '../contexts/AuthContext';
import { ShoppingCart, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

function ProductGrid() {
  const [products, setProducts] = useState<Product[]>([]);
  const { addToCart } = useCart();
  const { isAuthenticated, isLoading } = useAuth();
  const { addToWishlist, isInWishlist, isLoaded, refreshWishlist } = useWishlist();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getAllProducts();
        setProducts(data);
      } catch (error) {
        console.error('Failed to fetch products:', error);
      }
    };

    fetchProducts();
  }, []);

  const handleAddToCart = (product: Product) => {
    addToCart(product, 1);
    alert('Added to cart');
  };

  const handleAddToWishlist = (product: Product) => {
    addToWishlist(product);
    refreshWishlist(); // ensure heart icon syncs
    alert('Added to wishlist');
  };

  // ✅ Wait until wishlist is loaded
  if (!isLoaded) return <div className="pt-24 pb-16 text-center">Loading wishlist...</div>;

  return (
    <div className="container-custom pt-24 pb-16">
      <h1 className="text-2xl font-bold mb-6">Products</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map(product => (
          <div key={product.id} className="bg-white rounded shadow-sm p-4 relative group hover:shadow-md transition">
            
            {/* Heart Icon */}
            {!isLoading && isAuthenticated && (
              <button
                onClick={() => handleAddToWishlist(product)}
                className="absolute top-2 right-2 text-red-500 z-10"
              >
                <Heart
                  size={20}
                  fill={isInWishlist(product.id) ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  className={isInWishlist(product.id) ? 'text-red-500' : ''}
                />
              </button>
            )}

            {/* Product image & link */}
            <Link to={`/products/${product.id}`}>
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-40 object-cover rounded mb-2"
              />
              <h2 className="font-semibold text-lg">{product.name}</h2>

              {/* Discounted Price */}
              <div className="text-sm mt-1">
                {product.discountPercentage > 0 ? (
                  <>
                    <span className="text-primary font-medium mr-2">
                      ₹{(product.price * (1 - product.discountPercentage / 100)).toFixed(2)}
                    </span>
                    <span className="line-through text-gray-400">
                      ₹{product.price.toFixed(2)}
                    </span>
                  </>
                ) : (
                  <span className="text-gray-700">₹{product.price.toFixed(2)}</span>
                )}
              </div>
            </Link>

            {/* Add to cart */}
            {!isLoading && (
              <button
                onClick={() => handleAddToCart(product)}
                className="btn btn-sm btn-primary mt-3 flex items-center gap-2 w-full justify-center"
              >
                <ShoppingCart size={18} /> Add to Cart
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProductGrid;
