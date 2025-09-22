import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { getUserProfile, updateUserProfile, deleteUserAccount } from '../services/profileService';
import { UserProfile } from '../types';
import {
  Edit2, ShoppingBag, User, Mail, Phone, MapPin,
  Save, X, Trash2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function ProfilePage() {
  const { user, logout } = useAuth();
  const { cartItems } = useCart();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'India',
  });

  useEffect(() => {
    const fetchProfile = async () => {
      if (user?.id) {
        try {
          setIsLoading(true);
          const data = await getUserProfile(user.id);
          if (data) {
            setProfile(data);
            setFormData({
              name: data.name || '',
              phone: data.phone || '',
              address: data.address || '',
              city: data.city || '',
              state: data.state || '',
              postal_code: data.postal_code || '',
              country: data.country || 'India',
            });
          }
        } catch (error) {
          console.error('Error fetching profile:', error);
        } finally {
          setIsLoading(false);
        }
      }
    };
    fetchProfile();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (user?.id) {
      try {
        setIsSaving(true);
        const updateRes = await updateUserProfile(user.id, formData);

        if (updateRes.status === 'success') {
          const refreshedProfile = await getUserProfile(user.id);
          setProfile(refreshedProfile);
          setFormData({
            name: refreshedProfile.name || '',
            phone: refreshedProfile.phone || '',
            address: refreshedProfile.address || '',
            city: refreshedProfile.city || '',
            state: refreshedProfile.state || '',
            postal_code: refreshedProfile.postal_code || '',
            country: refreshedProfile.country || 'India',
          });
          setIsEditing(false);
        } else {
          alert('Failed to update profile. Please try again.');
        }
      } catch (error) {
        console.error('Error updating profile:', error);
        alert('Failed to update profile. Please try again.');
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleCancel = () => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        phone: profile.phone || '',
        address: profile.address || '',
        city: profile.city || '',
        state: profile.state || '',
        postal_code: profile.postal_code || '',
        country: profile.country || 'India',
      });
    }
    setIsEditing(false);
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('Are you sure you want to delete your account?')) {
      if (user?.id) {
        try {
          const res = await deleteUserAccount(user.id);
          if (res.status === 'success') {
            alert('Account deleted successfully.');
            logout();
            navigate('/');
          } else {
            alert(res.message);
          }
        } catch (error) {
          console.error('Error deleting account:', error);
          alert('Failed to delete account.');
        }
      }
    }
  };

  if (isLoading) {
    return (
      <div className="pt-24 pb-16">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto text-center">
            <p>Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="pt-24 pb-16">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-2xl font-heading font-bold mb-4">Profile Not Found</h1>
            <p className="text-gray-600">Unable to load your profile information.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-16 bg-background">
      <div className="container-custom">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-heading font-bold mb-2">My Profile</h1>
            <p className="text-gray-600">Manage your account information and preferences</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-heading font-semibold">Personal Information</h2>
                  {!isEditing && (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="btn btn-outline flex items-center gap-2"
                    >
                      <Edit2 size={18} />
                      Edit Profile
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <InputField label="Full Name" icon={User} id="name" value={formData.name} onChange={setFormData} />
                    <InputField label="Phone Number" icon={Phone} id="phone" value={formData.phone} onChange={setFormData} />
                    <TextareaField label="Address" icon={MapPin} id="address" value={formData.address} onChange={setFormData} />
                    <InputGrid formData={formData} setFormData={setFormData} />

                    <div className="flex justify-end gap-4">
                      <button type="button" onClick={handleCancel} className="btn btn-outline flex items-center gap-2" disabled={isSaving}>
                        <X size={18} /> Cancel
                      </button>
                      <button type="submit" className="btn btn-primary flex items-center gap-2" disabled={isSaving}>
                        <Save size={18} /> {isSaving ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-6">
                    <DisplayField label="Full Name" icon={User} value={profile.name} />
                    <DisplayField label="Phone" icon={Phone} value={profile.phone || 'Not provided'} />
                    <DisplayField label="Email" icon={Mail} value={profile.email} />
                    <DisplayField label="Address" icon={MapPin} value={`${profile.address || ''} ${profile.city || ''} ${profile.state || ''} ${profile.postal_code || ''} ${profile.country || ''}`} />

                    <button
                      onClick={handleDeleteAccount}
                      className="mt-6 w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors font-medium flex items-center gap-2"
                    >
                      <Trash2 size={16} /> Delete Account
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Account Summary */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-heading font-semibold mb-4">Account Summary</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Account Type</span>
                    <span className="font-medium capitalize">{profile.role}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Member Since</span>
                    <span className="font-medium">2024</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Status</span>
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Active
                    </span>
                  </div>
                </div>
              </div>

              {/* Cart Summary */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center gap-2 mb-4">
                  <ShoppingBag size={20} className="text-primary" />
                  <h3 className="text-lg font-heading font-semibold">Current Cart</h3>
                </div>

                {cartItems.length === 0 ? (
                  <p className="text-gray-500 text-sm">Your cart is empty</p>
                ) : (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Items in Cart</span>
                      <span className="font-medium">{cartItems.length}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Total Items</span>
                      <span className="font-medium">
                        {cartItems.reduce((total, item) => total + item.quantity, 0)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t">
                      <span className="text-gray-600">Cart Value</span>
                      <span className="font-medium text-primary">
                        ₹{cartItems.reduce((total, item) => {
                          const price = item.product.discountPercentage > 0
                            ? item.product.price * (1 - item.product.discountPercentage / 100)
                            : item.product.price;
                          return total + price * item.quantity;
                        }, 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-heading font-semibold mb-4">Quick Actions</h3>
                <div className="space-y-2">
                <button
  onClick={() => navigate("/orders")}
  className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
>
                    Order History
                  </button>
                  <button
                    onClick={() => navigate('/wishlist')}
                    className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors"
                  >
                    Wishlist
                  </button>
                  <button onClick={() => navigate('/contact')} className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors">
                    Support Center
                  </button>
                  {profile.role === 'admin' && (
                    <button
                      onClick={() => navigate('/admin-panel')}
                      className="w-full text-left px-3 py-2 text-sm text-primary hover:bg-primary/10 rounded-md transition-colors font-medium"
                    >
                      Admin Panel
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const InputField = ({ label, icon: Icon, id, value, onChange }: any) => (
  <div>
    <label htmlFor={id} className="form-label flex items-center gap-2">
      <Icon size={16} /> {label}
    </label>
    <input
      type="text"
      id={id}
      value={value}
      onChange={(e) => onChange((prev: any) => ({ ...prev, [id]: e.target.value }))}
      className="form-input"
      required
    />
  </div>
);

const TextareaField = ({ label, icon: Icon, id, value, onChange }: any) => (
  <div>
    <label htmlFor={id} className="form-label flex items-center gap-2">
      <Icon size={16} /> {label}
    </label>
    <textarea
      id={id}
      value={value}
      onChange={(e) => onChange((prev: any) => ({ ...prev, [id]: e.target.value }))}
      rows={3}
      className="form-input resize-none"
      placeholder={`Enter your ${label.toLowerCase()}`}
    ></textarea>
  </div>
);

const InputGrid = ({ formData, setFormData }: any) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    {['city', 'state', 'postal_code', 'country'].map((field) => (
      <div key={field}>
        <label htmlFor={field} className="form-label capitalize">{field.replace('_', ' ')}</label>
        <input
          type="text"
          id={field}
          value={formData[field]}
          onChange={(e) => setFormData((prev: any) => ({ ...prev, [field]: e.target.value }))}
          className="form-input"
          placeholder={`Enter your ${field.replace('_', ' ')}`}
        />
      </div>
    ))}
  </div>
);

const DisplayField = ({ label, icon: Icon, value }: any) => (
  <div className="flex items-start gap-3">
    <Icon size={20} className="text-gray-400 mt-1" />
    <div>
      <h3 className="text-sm font-medium text-gray-500">{label}</h3>
      <p className="mt-1 text-gray-900">{value}</p>
    </div>
  </div>
);

export default ProfilePage;
