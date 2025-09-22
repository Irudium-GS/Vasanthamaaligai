
import { Product, ProductFilter, Category } from '../types';

// 🔄 Transform snake_case → camelCase for React
const transformProduct = (apiProduct: any): Product => {
  let images: string[] = [];
  try {
    images = Array.isArray(apiProduct.images)
      ? apiProduct.images
      : typeof apiProduct.images === 'string'
      ? JSON.parse(apiProduct.images)
      : [];
  } catch (err) {
    console.error("Error parsing images:", err);
  }

  return {
    id: apiProduct.id.toString(),
    name: apiProduct.name,
    description: apiProduct.description || '',
    short_description: apiProduct.short_description || '',
    price: parseFloat(apiProduct.price),
    comparePrice: parseFloat(apiProduct.compare_price) || 0,
    costPrice: parseFloat(apiProduct.cost_price) || 0,
    barcode: apiProduct.barcode || '',
    categoryId: apiProduct.category_id || null,
    category: apiProduct.category_name || 'Uncategorized',
    categoryName: apiProduct.category_name || '',
    image: apiProduct.image || (images.length > 0 ? images[0] : ''),
    images: images,
    stock: apiProduct.stock_quantity || apiProduct.stock || 0,
    sku: apiProduct.sku || '',
    weight: parseFloat(apiProduct.weight) || 0,
    dimensions: {
    length: parseFloat(apiProduct.length) || 0,
    width: parseFloat(apiProduct.width) || 0,
    height: parseFloat(apiProduct.height) || 0,
    },
    isFeatured: apiProduct.is_featured === 1 || apiProduct.is_featured === true,
    isActive: apiProduct.is_active === 1 || apiProduct.is_active === true,
    rating: apiProduct.rating || 0,
    ratingCount: apiProduct.rating_count || 0,
    discountPercentage: apiProduct.compare_price
      ? Math.round(((apiProduct.compare_price - apiProduct.price) / apiProduct.compare_price) * 100)
      : 0,
    features: apiProduct.tags || [],
    metaTitle: apiProduct.meta_title || '',
    metaDescription: apiProduct.meta_description || '',
    createdAt: apiProduct.created_at,
    updatedAt: apiProduct.updated_at,
  };
};

// ✅ Generic fetcher for all products
export async function fetchProducts() {
  const res = await fetch('http://localhost/MR_LION/backend/get_products.php', {
    credentials: 'include',
  });
  if (!res.ok) throw new Error('Failed to fetch products');
  return await res.json();
}

// ✅ Get products with filters
export const getProducts = async (filters?: ProductFilter): Promise<Product[]> => {
  try {
    const data = await fetchProducts();
    let filtered = data;

    if (filters?.category) {
      filtered = filtered.filter(
        (p: any) => p.category_name?.toLowerCase() === filters.category.toLowerCase()
      );
    }

    if (filters?.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(
        (p: any) =>
          p.name.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search) ||
          p.short_description?.toLowerCase().includes(search)
      );
    }

    if (filters?.minPrice !== undefined) {
      filtered = filtered.filter((p: any) => parseFloat(p.price) >= filters.minPrice!);
    }

    if (filters?.maxPrice !== undefined) {
      filtered = filtered.filter((p: any) => parseFloat(p.price) <= filters.maxPrice!);
    }

    if (filters?.limit) {
      filtered = filtered.slice(0, filters.limit);
    }

    return filtered.map(transformProduct);
  } catch (error) {
    console.error('Error fetching filtered products:', error);
    return [];
  }
};

// ✅ Get all products
export const getAllProducts = async (): Promise<Product[]> => {
  try {
    const data = await fetchProducts();
    return data.map(transformProduct);
  } catch (error) {
    console.error('Error fetching all products:', error);
    return [];
  }
};

// ✅ Get single product by ID
export const getProductById = async (id: string): Promise<Product | null> => {
  try {
    const res = await fetch(`http://localhost/MR_LION/backend/get_product_by_id.php?id=${id}`, {
      credentials: 'include',
    });
    if (!res.ok) throw new Error('Failed to fetch product');
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    return transformProduct(data);
  } catch (error) {
    console.error('Error fetching product by ID:', error);
    return null;
  }
};

// ✅ Create product
export const createProduct = async (productData: any) => {
  const response = await fetch('http://localhost/MR_LION/backend/add_product.php', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(productData),
  });

  const result = await response.json();
  if (result.status !== 'success') {
    throw new Error(result.message || 'Failed to create product');
  }
  return result;
};

// ✅ Update product
export const updateProduct = async (id: string, productData: any): Promise<void> => {
  const response = await fetch(`http://localhost/MR_LION/backend/update_product.php?id=${id}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(productData),
  });

  const result = await response.json();
  if (result.status !== 'success') {
    throw new Error(result.message || 'Failed to update product');
  }
};

// ✅ Delete product
export const deleteProduct = async (id: string): Promise<void> => {
  const response = await fetch(
    `http://localhost/MR_LION/backend/delete_product.php`,
    {
      method: "POST", // safer than DELETE
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id }),
    }
  );

  const result = await response.json();
  if (result.status !== "success") {
    throw new Error(result.message || "Failed to delete product");
  }
};


// ✅ Get categories
export async function getCategories(): Promise<Category[]> {
  const res = await fetch("http://localhost/MR_LION/backend/get_categories.php", {
    method: "GET",
    credentials: "include",
  });
  const data = await res.json();
  if (data.status === "success") {
    return data.categories.map((c: any) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
    }));
  } else {
    throw new Error("Failed to fetch categories");
  }
}

// ✅ Get featured products
export const getFeaturedProducts = async (): Promise<Product[]> => {
  try {
    const res = await fetch('http://localhost/MR_LION/backend/get_products.php?featured=1', {
      credentials: 'include',
    });
    if (!res.ok) throw new Error('Failed to fetch featured products');
    const data = await res.json();
    return data.map(transformProduct);
  } catch (error) {
    console.error('Error fetching featured products:', error);
    return [];
  }
};
