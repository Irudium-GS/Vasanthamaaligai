import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getProductById, updateProduct, getCategories } from '../services/productService';
import { Category } from '../types';

function EditProductPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    name: '',
    short_description: '',
    description: '',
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
    features: [] as string[],
    isFeatured: false,
    isActive: true,
  });

  const [featureInput, setFeatureInput] = useState('');

  // ✅ Only one useEffect to load product + categories
  useEffect(() => {
    if (!user?.role || user.role !== 'admin') {
      navigate('/');
      return;
    }

    const fetchData = async () => {
      try {
        const [productData, categoriesData] = await Promise.all([
          getProductById(id!),
          getCategories()
        ]);

        if (!productData || !productData.id) {
          alert('Product not found.');
          return;
        }

      // 🔥 Map backend data → form fields
            setFormData({
              name: productData.name || '',
              short_description: productData.short_description || '',
              description: productData.description || '',
              price: productData.price != null ? String(productData.price) : '',
              comparePrice: productData.comparePrice != null ? String(productData.comparePrice) : '',
              costPrice: productData.costPrice != null ? String(productData.costPrice) : '',
              categoryId: (productData as any).categoryId || (productData as any).category?.id || '',
              image: productData.image || '',
              sku: productData.sku || '',
              barcode: productData.barcode || '',
              weight: productData.weight != null ? String(productData.weight) : '',
              stock: productData.stock != null ? String(productData.stock) : '',
              length: productData.dimensions?.length != null ? String(productData.dimensions.length) : '',
              width: productData.dimensions?.width != null ? String(productData.dimensions.width) : '',
              height: productData.dimensions?.height != null ? String(productData.dimensions.height) : '',
              features: Array.isArray(productData.features) ? productData.features : [],
              isFeatured: !!productData.isFeatured,
              isActive: productData.isActive ?? true,
            });


      setCategories(categoriesData);
      } catch (error) {
        console.error('Error fetching product or categories:', error);
        alert('Failed to load product data.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, navigate, id]);

  // ✅ Input handlers
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const newValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFormData((prev) => ({ ...prev, [name]: newValue }));
  };

  const handleAddFeature = () => {
    if (featureInput.trim() && !formData.features.includes(featureInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        features: [...prev.features, featureInput.trim()],
      }));
      setFeatureInput('');
    }
  };

  const handleRemoveFeature = (feature: string) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((f) => f !== feature),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.price) {
      alert('Please fill in required fields');
      return;
    }

    try {
      setIsLoading(true);

      const updatedData = {
        ...formData,
        price: parseFloat(formData.price),
        comparePrice: parseFloat(formData.comparePrice) || 0,
        costPrice: parseFloat(formData.costPrice) || 0,
        stock: parseInt(formData.stock) || 0,
        weight: parseFloat(formData.weight) || 0,
        dimensions: {
          length: parseFloat(formData.length) || 0,
          width: parseFloat(formData.width) || 0,
          height: parseFloat(formData.height) || 0,
        },
      };

      await updateProduct(id!, updatedData);
      navigate('/dashboard');
    } catch (error) {
      console.error('Failed to update product:', error);
      alert('Update failed.');
    } finally {
      setIsLoading(false);
    }
  };

  if (loading) return <div className="text-center py-32">Loading...</div>;

  return (
    <div className="pt-24 pb-16">
      <div className="container-custom max-w-4xl mx-auto">
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center text-gray-600 hover:text-primary mb-4"
          >
            <ArrowLeft className="mr-2" size={20} />
            Back to Dashboard
          </button>
          <h1 className="text-2xl font-bold">Edit Product</h1>
        </div>

        {/* 🧾 Form Starts */}
        <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-6 space-y-6">
                      {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
            </div>
            
            <div>
              <label htmlFor="name" className="form-label">Product Name *</label>
              <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="form-input"
              required
              />
            </div>

            <div>
              <label htmlFor="categoryId" className="form-label">Category</label>
              <select
                id="categoryId"
                name="categoryId"
                value={formData.categoryId}
                onChange={handleInputChange}
                className="form-input"
              >
                <option value="">Select Category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

            </div>

            <div className="md:col-span-2">
              <label htmlFor="short_description" className="form-label">Short Description</label>
              <textarea
              id="short_description"
              name="short_description"
              value={formData.short_description}
              onChange={handleInputChange}
              rows={2}
              className="form-input resize-none"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="description" className="form-label">Description</label>
              <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              className="form-input resize-none"
              />
            </div>

            <div>
              <label htmlFor="image" className="form-label">Image URL</label>
              <input
              type="url"
              id="image"
              name="image"
              value={formData.image}
              onChange={handleInputChange}
              className="form-input"
              placeholder="https://example.com/image.jpg"
              />
            </div>

            <div>
              <label htmlFor="sku" className="form-label">SKU</label>
              <input
              type="text"
              id="sku"
              name="sku"
              value={formData.sku}
              onChange={handleInputChange}
              className="form-input"
              placeholder="PROD-001"
              />
            </div>
            </div>

            {/* Pricing */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-3">
              <h3 className="text-lg font-semibold mb-4">Pricing</h3>
            </div>
            
            <div>
              <label htmlFor="price" className="form-label">Price *</label>
              <input
              type="number"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleInputChange}
              className="form-input"
              step="0.01"
              min="0"
              required
              />
            </div>

            <div>
              <label htmlFor="comparePrice" className="form-label">Compare Price</label>
              <input
              type="number"
              id="comparePrice"
              name="comparePrice"
              value={formData.comparePrice}
              onChange={handleInputChange}
              className="form-input"
              step="0.01"
              min="0"
              />
            </div>

            <div>
              <label htmlFor="costPrice" className="form-label">Cost Price</label>
              <input
              type="number"
              id="costPrice"
              name="costPrice"
              value={formData.costPrice}
              onChange={handleInputChange}
              className="form-input"
              step="0.01"
              min="0"
              />
            </div>
            </div>

            {/* Inventory */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <h3 className="text-lg font-semibold mb-4">Inventory & Shipping</h3>
            </div>
            
            <div>
              <label htmlFor="stock" className="form-label">Stock Quantity</label>
              <input
              type="number"
              id="stock"
              name="stock"
              value={formData.stock || ''}
              onChange={handleInputChange}
              className="form-input"
              min="0"
              />
            </div>

            <div>
              <label htmlFor="weight" className="form-label">Weight (kg)</label>
              <input
              type="number"
              id="weight"
              name="weight"
              value={formData.weight}
              onChange={handleInputChange}
              className="form-input"
              step="0.01"
              min="0"
              />
            </div>

            <div>
              <label htmlFor="length" className="form-label">Length (cm)</label>
              <input
              type="number"
              id="length"
              name="length"
              value={formData.length || ''}
              onChange={handleInputChange}
              className="form-input"
              step="0.01"
              min="0"
              />
            </div>

            <div>
              <label htmlFor="width" className="form-label">Width (cm)</label>
              <input
              type="number"
              id="width"
              name="width"
              value={formData.width || ''}
              onChange={handleInputChange}
              className="form-input"
              step="0.01"
              min="0"
              />
            </div>

            <div>
              <label htmlFor="height" className="form-label">Height (cm)</label>
              <input
              type="number"
              id="height"
              name="height"
              value={formData.height || ''}
              onChange={handleInputChange}
              className="form-input"
              step="0.01"
              min="0"
              />
            </div>

            <div>
              <label htmlFor="barcode" className="form-label">Barcode</label>
              <input
              type="text"
              id="barcode"
              name="barcode"
              value={formData.barcode}
              onChange={handleInputChange}
              className="form-input"
              />
            </div>
            </div>

            {/* Features */}
            <div>
            <h3 className="text-lg font-semibold mb-4">Features</h3>
            <div className="flex gap-2 mb-3">
              <input
              type="text"
              value={featureInput}
              onChange={(e) => setFeatureInput(e.target.value)}
              className="form-input flex-grow"
              placeholder="Add a feature"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddFeature())}
              />
              <button
              type="button"
              onClick={handleAddFeature}
              className="btn btn-outline"
              >
              Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.features.map((feature, index) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary/10 text-primary"
              >
                {feature}
                <button
                type="button"
                onClick={() => handleRemoveFeature(feature)}
                className="ml-2 text-primary/60 hover:text-primary"
                >
                <X size={14} />
                </button>
              </span>
              ))}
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
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn btn-outline"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary flex items-center gap-2"
              disabled={isLoading}
            >
              <Save size={18} />
              {isLoading ? 'Updating...' : 'Update Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditProductPage;

