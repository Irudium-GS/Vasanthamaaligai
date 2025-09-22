import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, CartItem } from '../types';
import { useAuth } from './AuthContext';

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartCount: () => number;
  loading: boolean;
  refreshCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const { user, isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      isAuthenticated && user ? loadCartFromDatabase() : loadCartFromLocalStorage();
    }
  }, [isLoading, isAuthenticated, user]);

  const loadCartFromDatabase = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const res = await fetch(`http://localhost/MR_LION/backend/get_cart.php?user_id=${user.id}`, {
        credentials: 'include',
      });
      const data = await res.json();

      if (data.status === 'success') {
        const fetchedItems = data.cart.map((item: any) => ({
          product: {
            id: item.product_id,
            name: item.name,
            image: item.image,
            description: item.description,
            price: parseFloat(item.price),
            discountPercentage: parseFloat(item.discountPercentage ?? 0),
            stock: parseInt(item.stock ?? 0),
            rating: 0,
            ratingCount: 0,
          },
          quantity: parseInt(item.quantity),
        }));

        setCartItems(fetchedItems);
      }
    } catch (err) {
      console.error('Failed to fetch cart from DB:', err);
      loadCartFromLocalStorage();
    } finally {
      setLoading(false);
    }
  };

  const loadCartFromLocalStorage = () => {
    try {
      const storedCart = localStorage.getItem('cart');
      if (storedCart) {
        setCartItems(JSON.parse(storedCart));
      }
    } catch (err) {
      console.error('Failed to load cart from localStorage:', err);
    }
  };

  const saveCartToLocalStorage = (items: CartItem[]) => {
    try {
      localStorage.setItem('cart', JSON.stringify(items));
    } catch (err) {
      console.error('Failed to save cart:', err);
    }
  };

  const refreshCart = async () => {
    await loadCartFromDatabase();
  };

  const addToCart = async (product: Product, quantity: number) => {
    if (isAuthenticated && user) {
      const formData = new FormData();
      formData.append('user_id', user.id);
      formData.append('product_id', product.id);
      formData.append('quantity', quantity.toString());

      try {
        const res = await fetch('http://localhost/MR_LION/backend/add_to_cart.php', {
          method: 'POST',
          body: formData,
          credentials: 'include',
        });

        const result = await res.json();
        if (result.status === 'success') {
          await loadCartFromDatabase();
        }
      } catch (err) {
        console.error('Add to cart failed:', err);
      }
    } else {
      addToCartLocalStorage(product, quantity);
    }
  };

  const addToCartLocalStorage = (product: Product, quantity: number) => {
    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.product.id === product.id);
      const updatedItems = existingItem
        ? prevItems.map(item =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          )
        : [...prevItems, { product, quantity }];
      saveCartToLocalStorage(updatedItems);
      return updatedItems;
    });
  };

  const removeFromCart = async (productId: string) => {
    if (isAuthenticated && user) {
      try {
        await fetch('http://localhost/MR_LION/backend/remove_from_cart.php', {
          method: 'POST',
          body: new URLSearchParams({ user_id: user.id, product_id: productId }),
          credentials: 'include',
        });
        await loadCartFromDatabase();
      } catch (err) {
        console.error('Error removing item:', err);
      }
    } else {
      setCartItems(prev => {
        const updated = prev.filter(item => item.product.id !== productId);
        saveCartToLocalStorage(updated);
        return updated;
      });
    }
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    if (isAuthenticated && user) {
      try {
        const formData = new FormData();
        formData.append('user_id', user.id);
        formData.append('product_id', productId);
        formData.append('quantity', quantity.toString());

        await fetch('http://localhost/MR_LION/backend/update_cart_quantity.php', {
          method: 'POST',
          body: formData,
          credentials: 'include',
        });

        await loadCartFromDatabase();
      } catch (err) {
        console.error('Failed to update quantity:', err);
      }
    } else {
      setCartItems(prev =>
        prev.map(item =>
          item.product.id === productId ? { ...item, quantity } : item
        )
      );
    }
  };

  const clearCart = async () => {
    if (isAuthenticated && user) {
      try {
        const res = await fetch('http://localhost/MR_LION/backend/clear_cart.php', {
          method: 'POST',
          body: new URLSearchParams({ user_id: user.id }),
          credentials: 'include',
        });
        const result = await res.json();
        if (result.status === 'success') setCartItems([]);
      } catch (err) {
        console.error('Failed to clear cart:', err);
      }
    } else {
      setCartItems([]);
      localStorage.removeItem('cart');
    }
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => {
      const price = item.product.discountPercentage > 0
        ? item.product.price * (1 - item.product.discountPercentage / 100)
        : item.product.price;
      return total + price * item.quantity;
    }, 0);
  };

  const getCartCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getCartTotal,
        getCartCount,
        loading,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}
