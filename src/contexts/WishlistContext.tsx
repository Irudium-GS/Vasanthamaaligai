import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, WishlistItem } from '../types';
import { useAuth } from './AuthContext';
import {
  getWishlistItems,
  addToWishlist as addToWishlistDB,
  removeFromWishlist as removeFromWishlistDB,
} from '../services/wishlistService';

interface WishlistContextType {
  wishlistItems: WishlistItem[];
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  loading: boolean;
  refreshWishlist: () => void;
  isLoaded: boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const { user, isAuthenticated, isLoading } = useAuth();

  // Load wishlist from DB or localStorage based on auth status
useEffect(() => {
  const fetchWishlist = async () => {
    if (user?.id) {
      try {
        const res = await fetch(`http://localhost/your-backend/get_wishlist.php?user_id=${user.id}`, {
          credentials: 'include'
        });
        const data = await res.json();
        setWishlistItems(data);
        setIsLoaded(true);
      } catch (err) {
        console.error('Failed to fetch wishlist', err);
        setIsLoaded(true);
      }
    } else {
      setWishlistItems([]);
      setIsLoaded(true);
    }
  };

  fetchWishlist();
}, [user]);



  // Load from DB
  const loadWishlistFromDatabase = async () => {
    if (!user) return;
    try {
      setLoading(true);
      setIsLoaded(false);
      const items = await getWishlistItems(user.id);
        console.log('Fetched wishlist from DB:', items);
      setWishlistItems(items);
      setIsLoaded(true);
    } catch (error) {
      console.error('Failed to load wishlist from DB. Falling back to localStorage.', error);
      loadWishlistFromLocalStorage();
    } finally {
      setLoading(false);
    }
  };

  // Load from localStorage
  const loadWishlistFromLocalStorage = () => {
    try {
      const stored = localStorage.getItem('wishlist');
      if (stored) {
        const parsed: WishlistItem[] = JSON.parse(stored);
        setWishlistItems(parsed);
      } else {
        setWishlistItems([]);
      }
    } catch (error) {
      console.error('Failed to load wishlist from localStorage:', error);
    } finally {
      setIsLoaded(true);
    }
  };

  const saveWishlistToLocalStorage = (items: WishlistItem[]) => {
    try {
      localStorage.setItem('wishlist', JSON.stringify(items));
    } catch (error) {
      console.error('Failed to save wishlist to localStorage:', error);
    }
  };

  const refreshWishlist = () => {
    if (isAuthenticated && user) {
      loadWishlistFromDatabase();
    } else {
      loadWishlistFromLocalStorage();
    }
  };

  const addToWishlist = async (product: Product) => {
    if (isAuthenticated && user) {
      try {
        await addToWishlistDB(user.id, product.id);
        await loadWishlistFromDatabase(); // reload to update UI
      } catch (error) {
        console.error('Error adding to wishlist in DB, fallback to localStorage', error);
        addToWishlistLocalStorage(product);
      }
    } else {
      addToWishlistLocalStorage(product);
    }
  };

  const addToWishlistLocalStorage = (product: Product) => {
    setWishlistItems(prev => {
      const exists = prev.some(item => item.product.id === product.id);
      if (!exists) {
        const newItem: WishlistItem = {
          id: crypto.randomUUID(),
          user_id: user?.id || 'guest',
          product_id: product.id,
          created_at: new Date().toISOString(),
          product,
        };
        const updated = [...prev, newItem];
        saveWishlistToLocalStorage(updated);
        return updated;
      }
      return prev;
    });
  };

  const removeFromWishlist = async (productId: string) => {
    if (isAuthenticated && user) {
      try {
        await removeFromWishlistDB(user.id, productId);
        await loadWishlistFromDatabase();
      } catch (error) {
        console.error('Error removing from wishlist in DB', error);
        removeFromWishlistLocalStorage(productId);
      }
    } else {
      removeFromWishlistLocalStorage(productId);
    }
  };

  const removeFromWishlistLocalStorage = (productId: string) => {
    setWishlistItems(prev => {
      const updated = prev.filter(item => item.product.id !== productId);
      saveWishlistToLocalStorage(updated);
      return updated;
    });
  };

  const isInWishlist = (productId: string): boolean => {
    return wishlistItems.some(item => item.product.id === productId);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
        loading,
        refreshWishlist,
        isLoaded,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
