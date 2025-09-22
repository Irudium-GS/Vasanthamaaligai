// import { api } from './api';
import { Product, WishlistItem } from '../types';

export async function getWishlistItems(userId: string): Promise<WishlistItem[]> {
  const res = await fetch(`http://localhost/MR_LION/backend/get_wishlist.php?user_id=${userId}`, {
    credentials: 'include',
  });

  const data = await res.json();

  // ✅ Debug log here
  console.log('Wishlist fetched from server:', data);

  return data;
}


export const addToWishlist = async (userId: number, productId: number) => {
  const formData = new FormData();
  formData.append('user_id', userId.toString());
  formData.append('product_id', productId.toString());

  const res = await fetch('http://localhost/MR_LION/backend/add_to_wishlist.php', {
    method: 'POST',
    body: formData,
    credentials: 'include',
  });

  return res.json();
};


export const removeFromWishlist = async (userId: string, productId: string): Promise<void> => {
  const formData = new FormData();
  formData.append('user_id', userId);
  formData.append('product_id', productId);

  const res = await fetch('http://localhost/MR_LION/backend/remove_from_wishlist.php', {
    method: 'POST',
    body: formData,
    credentials: 'include',
  });

  const data = await res.json();
  if (data.status !== 'success') {
    throw new Error(data.message || 'Failed to remove from wishlist');
  }
};

export const isInWishlist = async (userId: string, productId: string): Promise<boolean> => {
  try {
    const response = await api.wishlist.checkItem(productId);
    
    if (response.success) {
      return response.in_wishlist;
    } else {
      return false;
    }
  } catch (error) {
    console.error('Error checking wishlist:', error);
    return false;
  }
};

// Transform API product data to frontend format
const transformProduct = (apiProduct: any): Product => {
  return {
    id: apiProduct.id.toString(),
    name: apiProduct.name,
    description: apiProduct.description || '',
    price: parseFloat(apiProduct.price),
    category: apiProduct.category?.name || 'Uncategorized',
    categoryId: apiProduct.category_id?.toString() || '',
    image: apiProduct.images && apiProduct.images.length > 0 
      ? apiProduct.images[0] 
      : 'https://images.pexels.com/photos/6996052/pexels-photo-6996052.jpeg',
    stock: apiProduct.stock_quantity || 0,
    rating: 4.5,
    ratingCount: 100,
    discountPercentage: apiProduct.compare_price 
      ? Math.round(((apiProduct.compare_price - apiProduct.price) / apiProduct.compare_price) * 100)
      : 0,
    features: apiProduct.tags || [],
    sku: apiProduct.sku || '',
    weight: parseFloat(apiProduct.weight) || 0,
    dimensions: {
      length: parseFloat(apiProduct.length) || 0,
      width: parseFloat(apiProduct.width) || 0,
      height: parseFloat(apiProduct.height) || 0,
    },
    isFeatured: apiProduct.is_featured || false,
  };
};