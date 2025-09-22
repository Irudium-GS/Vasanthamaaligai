import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save,  } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { createProduct, getCategories } from '../services/productService';
import { Category } from '../types';

function AddProductPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    short_description: '',
    price: '',
    comparePrice: '',
    costPrice: '',
    categoryId: '',
    image: '',
    stock: '',
    sku: '',
    barcode: '',
    weight: '',
    length: '',
    width: '',
    height: '',
    isFeatured: false,
    isActive: true,
  });

 useEffect(() => {
  if (!user?.role || user.role !== 'admin') {
    navigate('/');
    return;
  }

  const fetchCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  fetchCategories();
}, [user, navigate]);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      setFormData((prev) => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price) {
      alert('Please fill in all required fields');
      return;
    }

    const productData = {
      ...formData,
      price: parseFloat(formData.price),
      comparePrice: parseFloat(formData.comparePrice) || null,
      costPrice: parseFloat(formData.costPrice) || null,
      stock: parseInt(formData.stock) || 0,
      weight: parseFloat(formData.weight) || null,
      dimensions: {
        length: parseFloat(formData.length) || 0,
        width: parseFloat(formData.width) || 0,
        height: parseFloat(formData.height) || 0,
      },
    };

    try {
      setIsLoading(true);
      await createProduct(productData);
      alert('Product created successfully!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Error creating product:', error);
      alert('Failed to create product. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="pt-24 pb-16">
      <div className="container-custom">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center text-gray-600 hover:text-primary transition-colors mb-4"
            >
              <ArrowLeft size={20} className="mr-2" />
              Back to Dashboard
            </button>
            <h1 className="text-2xl md:text-3xl font-heading font-bold">Add New Product</h1>
            <p className="text-gray-600">Create a new product for your store</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm p-6 space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
              </div>

              <div>
                <label htmlFor="name" className="form-label">Product Name *</label>
                <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="form-input" required />
              </div>

              <div>
                <label htmlFor="categoryId" className="form-label">Category</label>
                <select name="categoryId" value={formData.categoryId} onChange={handleInputChange} className="form-input">
                  <option value="">Select Category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label htmlFor="short_description" className="form-label">Short Description</label>
                <textarea name="short_description" rows={4} value={formData.short_description} onChange={handleInputChange} className="form-input resize-none" />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="description" className="form-label">Description</label>
                <textarea name="description" rows={4} value={formData.description} onChange={handleInputChange} className="form-input resize-none" />
              </div>

              <div>
                <label htmlFor="image" className="form-label">Image URL</label>
                <input type="url" name="image" value={formData.image} onChange={handleInputChange} className="form-input" />
              </div>

              <div>
                <label htmlFor="sku" className="form-label">SKU</label>
                <input type="text" name="sku" value={formData.sku} onChange={handleInputChange} className="form-input" />
              </div>
            </div>

            {/* Pricing */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-3">
                <h3 className="text-lg font-semibold mb-4">Pricing</h3>
              </div>
              <div>
                <label htmlFor="price" className="form-label">Price *</label>
                <input type="number" name="price" value={formData.price} onChange={handleInputChange} className="form-input" step="0.01" required />
              </div>
              <div>
                <label htmlFor="comparePrice" className="form-label">Compare Price</label>
                <input type="number" name="comparePrice" value={formData.comparePrice} onChange={handleInputChange} className="form-input" step="0.01" />
              </div>
              <div>
                <label htmlFor="costPrice" className="form-label">Cost Price</label>
                <input type="number" name="costPrice" value={formData.costPrice} onChange={handleInputChange} className="form-input" step="0.01" />
              </div>
            </div>

            {/* Inventory & Dimensions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <h3 className="text-lg font-semibold mb-4">Inventory & Shipping</h3>
              </div>
              <div>
                <label htmlFor="stock" className="form-label">Stock Quantity</label>
                <input type="number" name="stock" value={formData.stock} onChange={handleInputChange} className="form-input" />
              </div>
              <div>
                <label htmlFor="weight" className="form-label">Weight (kg)</label>
                <input type="number" name="weight" value={formData.weight} onChange={handleInputChange} className="form-input" step="0.01" />
              </div>
              <div>
                <label htmlFor="length" className="form-label">Length (cm)</label>
                <input type="number" name="length" value={formData.length} onChange={handleInputChange} className="form-input" step="0.01" />
              </div>
              <div>
                <label htmlFor="width" className="form-label">Width (cm)</label>
                <input type="number" name="width" value={formData.width} onChange={handleInputChange} className="form-input" step="0.01" />
              </div>
              <div>
                <label htmlFor="height" className="form-label">Height (cm)</label>
                <input type="number" name="height" value={formData.height} onChange={handleInputChange} className="form-input" step="0.01" />
              </div>
              <div>
                <label htmlFor="barcode" className="form-label">Barcode</label>
                <input type="text" name="barcode" value={formData.barcode} onChange={handleInputChange} className="form-input" />
              </div>
            </div>

            {/* Settings */}

            <div>
              <h3 className="text-lg font-semibold mb-4">Settings</h3>
              <div className="flex flex-col md:flex-row md:justify-between gap-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="isFeatured"
                    checked={formData.isFeatured}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-primary border-gray-300 rounded"
                    id="isFeatured"
                  />
                  <label htmlFor="isFeatured" className="ml-2 text-sm text-gray-700">Featured Product</label>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-primary border-gray-300 rounded"
                    id="isActive"
                  />
                  <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">Is Active</label>
                </div>
              </div>
            </div>


            {/* Actions */}
            <div className="flex justify-end gap-4 pt-6 border-t">
              <button type="button" onClick={() => navigate('/dashboard')} className="btn btn-outline" disabled={isLoading}>Cancel</button>
              <button type="submit" className="btn btn-primary flex items-center gap-2" disabled={isLoading}>
                <Save size={18} />
                {isLoading ? 'Creating...' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddProductPage;


export const getProductById = async (id: string): Promise<Product | null> => {
  try {
    const res = await fetch(`http://localhost/MR_LION/backend/get_product_by_id.php?id=${id}`, {
      credentials: 'include',
    });

    if (!res.ok) throw new Error('Failed to fetch product');

    const data = await res.json();
    if (data.error) throw new Error(data.error);

    // ✅ Use the same transformation for consistency
    return transformProduct(data);
  } catch (error) {
    console.error('Error fetching product by ID:', error);
    return null;
  }
};
