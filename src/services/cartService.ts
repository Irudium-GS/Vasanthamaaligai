import { api } from './api';
import { Product, CartItem } from '../types';

export const getCartItems = async (userId: string): Promise<CartItem[]> => {
  try {
    const response = await api.cart.getItems();
    
    if (response.success) {
      return response.data.map((item: any) => ({
        product: transformProduct(item.product),
        quantity: item.quantity,
      }));
    } else {
      return [];
    }
  } catch (error) {
    console.error('Error fetching cart items:', error);
    return [];
  }
};

export const addToCart = async (userId: number, productId: string, quantity: number) => {
  const formData = new FormData()
  formData.append('user_id', userId.toString())
  formData.append('product_id', productId)
  formData.append('quantity', quantity.toString())

  const response = await fetch('http://localhost/MR_LION/backend/add_to_cart.php', {
    method: 'POST',
    body: formData,
    credentials: 'include',
  })

  const result = await response.json()
  if (result.status !== 'success') {
    throw new Error(result.message || 'Failed to add to cart')
  }

  return result
}


export const updateCartItemQuantity = async (userId: string, productId: string, quantity: number) => {
  const formData = new FormData();
  formData.append('user_id', userId);
  formData.append('product_id', productId);
  formData.append('quantity', quantity.toString());
  await fetch('http://localhost/MR_LION/backend/update_cart_quantity.php', {
    method: 'POST',
    body: formData,
    credentials: 'include',
  });
};

export const removeFromCart = async (userId: string, productId: string) => {
  const formData = new FormData();
  formData.append('user_id', userId);
  formData.append('product_id', productId);
  await fetch('http://localhost/MR_LION/backend/remove_from_cart.php', {
    method: 'POST',
    body: formData,
    credentials: 'include',
  });
};

export const clearCart = async (userId: string) => {
  const formData = new FormData();
  formData.append('user_id', userId);
  await fetch('http://localhost/MR_LION/backend/clear_cart.php', {
    method: 'POST',
    body: formData,
    credentials: 'include',
  });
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