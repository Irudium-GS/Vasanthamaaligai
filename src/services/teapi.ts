// Mock API service for pure frontend application
import { Product, Category, CartItem, WishlistItem, User } from '../types';

// Mock data
const mockCategories: Category[] = [
  {
    id: '1',
    name: 'Kitchen Essentials',
    slug: 'kitchen-essentials',
    description: 'Must-have tools for your culinary adventures',
    image_url: 'https://images.pexels.com/photos/6996052/pexels-photo-6996052.jpeg',
    parent_id: null,
    is_active: true,
    sort_order: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: '2',
    name: 'Cookware',
    slug: 'cookware',
    description: 'Premium pots, pans, and bakeware',
    image_url: 'https://images.pexels.com/photos/6605308/pexels-photo-6605308.jpeg',
    parent_id: null,
    is_active: true,
    sort_order: 2,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: '3',
    name: 'Appliances',
    slug: 'appliances',
    description: 'Modern technology for your kitchen',
    image_url: 'https://images.pexels.com/photos/4112715/pexels-photo-4112715.jpeg',
    parent_id: null,
    is_active: true,
    sort_order: 3,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: '4',
    name: 'Dining',
    slug: 'dining',
    description: 'Elegant dining and serving accessories',
    image_url: 'https://images.pexels.com/photos/6996085/pexels-photo-6996085.jpeg',
    parent_id: null,
    is_active: true,
    sort_order: 4,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  {
    id: '5',
    name: 'Storage',
    slug: 'storage',
    description: 'Smart storage solutions for your kitchen',
    image_url: 'https://images.pexels.com/photos/6306087/pexels-photo-6306087.jpeg',
    parent_id: null,
    is_active: true,
    sort_order: 5,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  }
];

const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Premium Non-Stick Frying Pan',
    description: 'Professional-grade non-stick frying pan with ceramic coating. Perfect for healthy cooking with minimal oil. Features ergonomic handle and even heat distribution.',
    price: 2499,
    category: 'Cookware',
    categoryId: '2',
    image: 'https://images.pexels.com/photos/6605308/pexels-photo-6605308.jpeg',
    stock: 25,
    rating: 4.5,
    ratingCount: 128,
    discountPercentage: 30,
    features: ['Non-stick ceramic coating', 'Ergonomic handle', 'Even heat distribution', 'Dishwasher safe'],
    sku: 'PAN-001',
    weight: 1.2,
    dimensions: { length: 30, width: 30, height: 5 },
    isFeatured: true
  },
  {
    id: '2',
    name: 'Stainless Steel Cookware Set',
    description: 'Complete 7-piece stainless steel cookware set including pots, pans, and lids. Dishwasher safe and compatible with all cooktops including induction.',
    price: 8999,
    category: 'Cookware',
    categoryId: '2',
    image: 'https://images.pexels.com/photos/6996052/pexels-photo-6996052.jpeg',
    stock: 15,
    rating: 4.8,
    ratingCount: 89,
    discountPercentage: 31,
    features: ['7-piece set', 'Induction compatible', 'Dishwasher safe', 'Professional grade'],
    sku: 'SET-001',
    weight: 5.5,
    dimensions: { length: 45, width: 35, height: 25 },
    isFeatured: true
  },
  {
    id: '3',
    name: 'Digital Kitchen Scale',
    description: 'Precision digital kitchen scale with LCD display. Weighs up to 5kg with 1g accuracy. Perfect for baking and portion control.',
    price: 1299,
    category: 'Kitchen Essentials',
    categoryId: '1',
    image: 'https://images.pexels.com/photos/4112715/pexels-photo-4112715.jpeg',
    stock: 30,
    rating: 4.3,
    ratingCount: 156,
    discountPercentage: 32,
    features: ['LCD display', '5kg capacity', '1g accuracy', 'Auto shut-off'],
    sku: 'SCALE-001',
    weight: 1.8,
    dimensions: { length: 25, width: 20, height: 3 },
    isFeatured: true
  },
  {
    id: '4',
    name: 'Multi-Function Food Processor',
    description: 'Powerful 800W food processor with multiple attachments. Chop, slice, dice, and puree with ease. Large 2L capacity bowl.',
    price: 5999,
    category: 'Appliances',
    categoryId: '3',
    image: 'https://images.pexels.com/photos/6996085/pexels-photo-6996085.jpeg',
    stock: 12,
    rating: 4.6,
    ratingCount: 73,
    discountPercentage: 25,
    features: ['800W motor', '2L capacity', 'Multiple attachments', 'Safety lock'],
    sku: 'PROC-001',
    weight: 4.2,
    dimensions: { length: 35, width: 25, height: 40 },
    isFeatured: true
  },
  {
    id: '5',
    name: 'Bamboo Cutting Board Set',
    description: 'Eco-friendly bamboo cutting board set with 3 different sizes. Naturally antimicrobial and gentle on knives.',
    price: 1599,
    category: 'Kitchen Essentials',
    categoryId: '1',
    image: 'https://images.pexels.com/photos/6306087/pexels-photo-6306087.jpeg',
    stock: 40,
    rating: 4.4,
    ratingCount: 92,
    discountPercentage: 30,
    features: ['3-piece set', 'Eco-friendly bamboo', 'Antimicrobial', 'Knife-friendly'],
    sku: 'BOARD-001',
    weight: 2.1,
    dimensions: { length: 40, width: 30, height: 3 },
    isFeatured: false
  },
  {
    id: '6',
    name: 'Ceramic Dinner Plate Set',
    description: 'Elegant 6-piece ceramic dinner plate set. Microwave and dishwasher safe. Perfect for everyday dining and special occasions.',
    price: 2299,
    category: 'Dining',
    categoryId: '4',
    image: 'https://images.pexels.com/photos/6489663/pexels-photo-6489663.jpeg',
    stock: 22,
    rating: 4.2,
    ratingCount: 67,
    discountPercentage: 20,
    features: ['6-piece set', 'Microwave safe', 'Dishwasher safe', 'Elegant design'],
    sku: 'PLATE-001',
    weight: 3.5,
    dimensions: { length: 27, width: 27, height: 2 },
    isFeatured: false
  },
  {
    id: '7',
    name: 'Glass Storage Container Set',
    description: 'Airtight glass storage containers with leak-proof lids. Set of 5 different sizes for all your storage needs.',
    price: 1899,
    category: 'Storage',
    categoryId: '5',
    image: 'https://images.pexels.com/photos/6489663/pexels-photo-6489663.jpeg',
    stock: 35,
    rating: 4.7,
    ratingCount: 134,
    discountPercentage: 25,
    features: ['5-piece set', 'Airtight seal', 'Leak-proof', 'Freezer safe'],
    sku: 'STORAGE-001',
    weight: 2.8,
    dimensions: { length: 20, width: 15, height: 8 },
    isFeatured: false
  },
  {
    id: '8',
    name: 'Electric Rice Cooker',
    description: 'Smart electric rice cooker with multiple cooking modes. 1.8L capacity perfect for families. Auto keep-warm function.',
    price: 3499,
    category: 'Appliances',
    categoryId: '3',
    image: 'https://images.pexels.com/photos/4112715/pexels-photo-4112715.jpeg',
    stock: 18,
    rating: 4.5,
    ratingCount: 98,
    discountPercentage: 28,
    features: ['1.8L capacity', 'Multiple cooking modes', 'Auto keep-warm', 'Non-stick inner pot'],
    sku: 'RICE-001',
    weight: 3.2,
    dimensions: { length: 28, width: 25, height: 22 },
    isFeatured: true
  }
];

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock API functions
export const api = {
  // Auth endpoints
  auth: {
    register: async (userData: { name: string; email: string; password: string }) => {
      await delay(1000);
      return {
        success: true,
        message: 'User registered successfully',
        user: {
          id: Date.now().toString(),
          name: userData.name,
          email: userData.email,
          role: 'user'
        }
      };
    },

    login: async (credentials: { email: string; password: string }) => {
      await delay(1000);
      
      // Mock admin login
      if (credentials.email === 'admin@mrlion.com' && credentials.password === 'admin123') {
        return {
          success: true,
          token: 'mock-admin-token',
          user: {
            id: 'admin-1',
            name: 'Admin User',
            email: 'admin@mrlion.com',
            role: 'admin'
          }
        };
      }
      
      // Mock regular user login
      if (credentials.email && credentials.password) {
        return {
          success: true,
          token: 'mock-user-token',
          user: {
            id: Date.now().toString(),
            name: 'John Doe',
            email: credentials.email,
            role: 'user'
          }
        };
      }
      
      throw new Error('Invalid credentials');
    },

    logout: async () => {
      await delay(500);
      return { success: true };
    },

    me: async () => {
      await delay(500);
      const token = localStorage.getItem('auth_token');
      if (!token) throw new Error('No token found');
      
      return {
        success: true,
        user: {
          id: 'user-1',
          name: 'John Doe',
          email: 'user@example.com',
          role: 'user'
        }
      };
    },

    refresh: async () => {
      await delay(500);
      return {
        success: true,
        token: 'new-mock-token'
      };
    }
  },

  // Products endpoints
  products: {
    getAll: async (params?: Record<string, any>) => {
      await delay(800);
      let filteredProducts = [...mockProducts];
      
      // Filter by category
      if (params?.category) {
        const category = mockCategories.find(c => c.slug === params.category);
        if (category) {
          filteredProducts = filteredProducts.filter(p => p.categoryId === category.id);
        }
      }
      
      // Search filter
      if (params?.search) {
        const searchTerm = params.search.toLowerCase();
        filteredProducts = filteredProducts.filter(p => 
          p.name.toLowerCase().includes(searchTerm) ||
          p.description.toLowerCase().includes(searchTerm)
        );
      }
      
      return {
        success: true,
        data: filteredProducts
      };
    },

    getById: async (id: string) => {
      await delay(500);
      const product = mockProducts.find(p => p.id === id);
      if (!product) throw new Error('Product not found');
      
      return {
        success: true,
        data: product
      };
    },

    getFeatured: async () => {
      await delay(600);
      const featuredProducts = mockProducts.filter(p => p.isFeatured);
      return {
        success: true,
        data: featuredProducts
      };
    },

    create: async (productData: any) => {
      await delay(1000);
      const newProduct: Product = {
        id: Date.now().toString(),
        name: productData.name,
        description: productData.description || '',
        price: parseFloat(productData.price),
        category: mockCategories.find(c => c.id === productData.categoryId)?.name || 'Uncategorized',
        categoryId: productData.categoryId || '',
        image: productData.image || 'https://images.pexels.com/photos/6996052/pexels-photo-6996052.jpeg',
        stock: parseInt(productData.stock) || 0,
        rating: 4.5,
        ratingCount: 0,
        discountPercentage: 0,
        features: productData.features || [],
        sku: productData.sku || '',
        weight: parseFloat(productData.weight) || 0,
        dimensions: productData.dimensions || { length: 0, width: 0, height: 0 },
        isFeatured: productData.isFeatured || false
      };
      
      mockProducts.push(newProduct);
      
      return {
        success: true,
        data: newProduct
      };
    },

    update: async (id: string, productData: any) => {
      await delay(1000);
      const index = mockProducts.findIndex(p => p.id === id);
      if (index === -1) throw new Error('Product not found');
      
      mockProducts[index] = {
        ...mockProducts[index],
        name: productData.name,
        description: productData.description || '',
        price: parseFloat(productData.price),
        category: mockCategories.find(c => c.id === productData.categoryId)?.name || 'Uncategorized',
        categoryId: productData.categoryId || '',
        image: productData.image || mockProducts[index].image,
        stock: parseInt(productData.stock) || 0,
        features: productData.features || [],
        sku: productData.sku || '',
        weight: parseFloat(productData.weight) || 0,
        dimensions: productData.dimensions || { length: 0, width: 0, height: 0 },
        isFeatured: productData.isFeatured || false
      };
      
      return {
        success: true,
        data: mockProducts[index]
      };
    },

    delete: async (id: string) => {
      await delay(800);
      const index = mockProducts.findIndex(p => p.id === id);
      if (index === -1) throw new Error('Product not found');
      
      mockProducts.splice(index, 1);
      
      return {
        success: true
      };
    }
  },

  // Categories endpoints
  categories: {
    getAll: async () => {
      await delay(500);
      return {
        success: true,
        data: mockCategories
      };
    },

    getById: async (id: string) => {
      await delay(500);
      const category = mockCategories.find(c => c.id === id);
      if (!category) throw new Error('Category not found');
      
      return {
        success: true,
        data: category
      };
    }
  },

  // Cart endpoints (mock - using localStorage)
  cart: {
    getItems: async () => {
      await delay(500);
      const cartData = localStorage.getItem('cart_items');
      const items = cartData ? JSON.parse(cartData) : [];
      return {
        success: true,
        data: items
      };
    },

    addItem: async (productId: string, quantity: number) => {
      await delay(500);
      return {
        success: true,
        message: 'Item added to cart'
      };
    },

    updateItem: async (productId: string, quantity: number) => {
      await delay(500);
      return {
        success: true,
        message: 'Cart item updated'
      };
    },

    removeItem: async (productId: string) => {
      await delay(500);
      return {
        success: true,
        message: 'Item removed from cart'
      };
    },

    clear: async () => {
      await delay(500);
      localStorage.removeItem('cart_items');
      return {
        success: true,
        message: 'Cart cleared'
      };
    }
  },

  // Wishlist endpoints (mock - using localStorage)
  wishlist: {
    getItems: async () => {
      await delay(500);
      const wishlistData = localStorage.getItem('wishlist_items');
      const items = wishlistData ? JSON.parse(wishlistData) : [];
      return {
        success: true,
        data: items
      };
    },

    addItem: async (productId: string) => {
      await delay(500);
      return {
        success: true,
        message: 'Item added to wishlist'
      };
    },

    removeItem: async (productId: string) => {
      await delay(500);
      return {
        success: true,
        message: 'Item removed from wishlist'
      };
    },

    checkItem: async (productId: string) => {
      await delay(300);
      const wishlistData = localStorage.getItem('wishlist_items');
      const items = wishlistData ? JSON.parse(wishlistData) : [];
      const inWishlist = items.some((item: any) => item.product_id === productId);
      
      return {
        success: true,
        in_wishlist: inWishlist
      };
    }
  }
};

export default api;