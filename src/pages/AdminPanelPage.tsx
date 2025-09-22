import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Package, 
  ShoppingCart, 
  Users, 
  TrendingUp, 
  DollarSign,
  Eye,
  Edit2,
  Trash2,
  Plus,
  Search,
  BarChart3,
  Upload
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Product, Order } from '../types';
import { getAllProducts, deleteProduct } from '../services/productService';
import { getUserOrders } from '../services/paymentService';
import { getAllUsers, updateUser, deleteUser, getAllOrders, getAdminStats } from "../services/adminService";
import AdminOrderDetailsModal from "./AdminOrderDetailsModal";


function AdminPanelPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
const [loading, setLoading] = useState(true);
const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
const [selectedOrder, setSelectedOrder] = useState<OrderDetails | null>(null);
const [isModalOpen, setIsModalOpen] = useState(false);

const [users, setUsers] = useState<User[]>([]);
const [loadingUsers, setLoadingUsers] = useState(true);
const [errorUsers, setErrorUsers] = useState<string | null>(null);

useEffect(() => {
  if (activeTab === "users") {
    fetchUsers();
  }
}, [activeTab]);

const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;

  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await fetch("http://localhost/mr_lion/backend/bulk_upload_products.php", {
      method: "POST",
      body: formData,
      credentials: "include", // keep session
    });

    const data = await res.json();
    if (data.status === "success") {
      alert(`${data.inserted} products uploaded successfully`);
      getAllProducts(); // refresh product list
    } else {
      alert("Error: " + data.message);
    }
  } catch (err) {
    console.error(err);
    alert("Failed to upload products");
  }
};
const fetchUsers = async () => {
  try {
    setLoadingUsers(true);
    const data = await getAllUsers();

    // Ensure is_active is always a number (0 or 1)
    const normalized = data.map((u: any) => ({
      ...u,
      is_active: Number(u.is_active),
    }));

    setUsers(normalized);
  } catch (err) {
    setErrorUsers(err instanceof Error ? err.message : "Failed to load users");
  } finally {
    setLoadingUsers(false);
  }
};

const handleToggleStatus = async (user: User) => {
  try {
    const newStatus = user.is_active ? 0 : 1;
    await updateUser({ id: user.id, is_active: newStatus });

    // update only that user in the state
    setUsers((prev) =>
      prev.map((u) =>
        u.id === user.id ? { ...u, is_active: newStatus } : u
      )
    );
  } catch (err) {
    alert("Failed to update user status");
  }
};



const handleDeleteUser = async (id: number) => {
  if (!window.confirm("Are you sure you want to delete this user?")) return;
  try {
    await deleteUser(id);
    setUsers((prev) => prev.filter((u) => u.id !== id));
  } catch (err) {
    alert("Failed to delete user");
  }
};
const [stats, setStats] = useState<AdminStats | null>(null);

  useEffect(() => {
    // Redirect if not admin
    if (!user?.role || user.role !== 'admin') {
      navigate('/');
      return;
    }

    fetchData();
  }, [user, navigate]);

  const fetchData = async () => {
    try {
      setLoading(true);
     
  const [productsData, ordersData, statsData] = await Promise.all([
  getAllProducts(),
  getAllOrders().catch(() => []),
  getAdminStats()
]);

         setProducts(productsData);
      setOrders(ordersData as Order[]);
      setStats(statsData);
    } catch (error) {
      console.error('Failed to fetch admin data', error);
    } finally {
      setLoading(false);
    }
  };

const handleDeleteProduct = async (id: string) => {
  if (!window.confirm("Are you sure you want to delete this product?")) return;

  try {
    await deleteProduct(id);
    alert("Product deleted successfully!");
    // Refresh product list
    setProducts(products.filter((p) => p.id !== id));
  } catch (error: any) {
    console.error("Error deleting product:", error);
    alert("Failed to delete product. Please try again.");
  }
};


  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.sku?.toLowerCase().includes(searchQuery.toLowerCase())
  );


  // Calculate stats
  // const totalProducts = products.length;
  // const totalOrders = orders.length;
  // const totalRevenue = orders.reduce((sum, order) => sum + order.total_amount, 0);
  // const lowStockProducts = products.filter(p => p.stock <= 5).length;

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-16 bg-background min-h-screen">
      <div className="container-custom">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-heading font-bold mb-2">Admin Panel</h1>
          <p className="text-gray-600">Manage your e-commerce store</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Products</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalProducts}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <ShoppingCart className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">₹{stats.totalRevenue.toFixed(2)}</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-full">
                <DollarSign className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Low Stock</p>
                <p className="text-2xl font-bold text-gray-900">{stats.lowStockProducts}</p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <TrendingUp className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-8">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'overview', name: 'Overview', icon: BarChart3 },
                { id: 'products', name: 'Products', icon: Package },
                { id: 'orders', name: 'Orders', icon: ShoppingCart },
                { id: 'users', name: 'Users', icon: Users },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-primary text-primary'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon size={18} />
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'overview' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Sales Overview</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Recent Orders</h3>
                    <div className="space-y-3">
                      {orders.slice(0, 5).map((order) => (
                        <div key={order.id} className="flex justify-between items-center">
                          <div>
                            <p className="font-medium">{order.order_number}</p>
                            <p className="text-sm text-gray-500">
                              {new Date(order.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                           <p className="font-medium">
  ₹{Number(order.total_amount).toFixed(2)}
</p>
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                              order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                              order.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Low Stock Alert</h3>
                    <div className="space-y-3">
                      {products.filter(p => p.stock <= 5).slice(0, 5).map((product) => (
                        <div key={product.id} className="flex justify-between items-center">
                          <div>
                            <p className="font-medium">{product.name}</p>
                            <p className="text-sm text-gray-500">{product.sku}</p>
                          </div>
                          <span className="text-red-600 font-medium">{product.stock} left</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'products' && (
              <div>
                <div className="flex flex-col md:flex-row items-center justify-between mb-6 gap-4">
                  <h2 className="text-xl font-semibold">Product Management</h2>
                  <button
                    onClick={() => navigate('/dashboard/products/new')}
                    className="btn btn-primary flex items-center gap-2"
                  >
                    <Plus size={20} />
                    Add New Product
                  </button>
                    <label className="btn btn-secondary flex items-center gap-2 cursor-pointer">
      <Upload size={20} />
      Bulk Upload
      <input
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={handleBulkUpload}
      />
    </label>
                </div>

                {/* Search Bar */}
                <div className="mb-6">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="text"
                      placeholder="Search products by name, category, or SKU..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                {/* Products Table */}
                <div className="overflow-x-auto bg-white rounded-lg shadow">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Image
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Product
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Category
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Short Description
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Price
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Stock
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Size (L×W×H)
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredProducts.map((product) => (
                        <tr key={product.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="h-16 w-16 flex-shrink-0">
                              <img
                                className="h-16 w-16 rounded-lg object-cover"
                                src={product.image}
                                alt={product.name}
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.src = 'https://images.pexels.com/photos/6996052/pexels-photo-6996052.jpeg';
                                }}
                              />
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{product.name}</div>
                              <div className="text-sm text-gray-500">SKU: {product.sku || 'N/A'}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-primary/10 text-primary">
                              {product.category || 'N/A'}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-500 max-w-xs truncate">
                              {product.short_description || 'No description'}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-500 max-w-xs truncate">
                              {product.description || 'No description'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            ₹{product.price.toFixed(2)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              product.stock > 10
                                ? 'bg-green-100 text-green-800'
                                : product.stock > 0
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {product.stock}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {product.dimensions
    ? `${product.dimensions.length}×${product.dimensions.width}×${product.dimensions.height}`
    : '0×0×0'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => navigate(`/products/${product.id}`)}
                                className="text-blue-600 hover:text-blue-800"
                                title="View Product"
                              >
                                <Eye size={18} />
                              </button>
                              <button
                                onClick={() => navigate(`/dashboard/products/${product.id}/edit`)}
                                className="text-primary hover:text-primary/80"
                                title="Edit Product"
                              >
                                <Edit2 size={18} />
                              </button>

                              <button
                                onClick={() => handleDeleteProduct(product.id)}
                                disabled={deleteLoading === product.id}
                                className="text-red-600 hover:text-red-800 disabled:opacity-50"
                                title="Delete Product"
                              >
                                {deleteLoading === product.id ? (
                                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-red-600"></div>
                                ) : (
                                  <Trash2 size={18} />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    
                  </table>
                  
                  {filteredProducts.length === 0 && (
                    <div className="text-center py-12">
                      <h3 className="text-lg font-medium text-gray-600 mb-2">No products found</h3>
                      <p className="text-gray-500 mb-4">
                        {searchQuery ? 'Try adjusting your search criteria' : 'Get started by adding your first product'}
                      </p>
                      {!searchQuery && (
                        <button
                          onClick={() => navigate('/dashboard/products/new')}
                          className="btn btn-primary"
                        >
                          Add Your First Product
                        </button>
                      )}
                    </div>
                  )}
                   {/* Bulk Upload Button */}
   
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Order Management</h2>
                <div className="bg-white rounded-lg shadow overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Order Number
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Payment
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {orders.map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {order.order_number}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(order.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                              order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                              order.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              order.payment_status === 'paid' ? 'bg-green-100 text-green-800' :
                              order.payment_status === 'failed' ? 'bg-red-100 text-red-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {order.payment_status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            ₹{Number(order.total_amount).toFixed(2)}
                          </td>
                         <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
  <button
    className="text-primary hover:text-primary/80"
    onClick={() => {
      setSelectedOrder(order); // 'order' is the current order object
      setIsModalOpen(true);
    }}
  >
    View Details
  </button>
</td>

                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <AdminOrderDetailsModal
  order={selectedOrder}
  isOpen={isModalOpen}
  onClose={() => setIsModalOpen(false)}
  onUpdateOrder={fetchData} // refresh order list after updating
/>

                  
                  {orders.length === 0 && (
                    <div className="text-center py-12">
                      <h3 className="text-lg font-medium text-gray-600 mb-2">No orders found</h3>
                      <p className="text-gray-500">Orders will appear here once customers start purchasing.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

       {activeTab === "users" && (
  <div>
    <h2 className="text-xl font-semibold mb-6">User Management</h2>

    <div className="bg-white rounded-lg shadow p-6">
      {loadingUsers ? (
        <p className="text-gray-500">Loading users...</p>
      ) : errorUsers ? (
        <p className="text-red-500">{errorUsers}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="p-3 border">ID</th>
                <th className="p-3 border">Name</th>
                <th className="p-3 border">Email</th>
                <th className="p-3 border">Role</th>
                <th className="p-3 border">Status</th>
                <th className="p-3 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="p-3 border">{u.id}</td>
                  <td className="p-3 border">{u.name}</td>
                  <td className="p-3 border">{u.email}</td>
                  <td className="p-3 border">{u.role}</td>
                  <td className="p-3 border">
                    {u.is_active ? (
                      <span className="px-2 py-1 text-xs rounded bg-green-100 text-green-700">
                        Active
                      </span>
                    ) : (
                      <span className="px-2 py-1 text-xs rounded bg-red-100 text-red-700">
                        Inactive
                      </span>
                    )}
                  </td>
                  <td className="p-3 border space-x-2">
                  <button
  onClick={() => handleToggleStatus(u)}
  className={`px-3 py-1 text-white text-sm rounded ${
    u.is_active ? "bg-red-500" : "bg-green-500"
  }`}
>
  {u.is_active ? "Deactivate" : "Activate"}
</button>

                    <button
                      onClick={() => handleDeleteUser(u.id)}
                      className="px-3 py-1 bg-red-500 text-white text-sm rounded"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  </div>
)}


          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminPanelPage;