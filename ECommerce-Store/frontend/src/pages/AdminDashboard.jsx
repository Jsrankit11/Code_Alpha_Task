import React, { useEffect, useState, useContext } from 'react';
import API from '../services/api';
import { ToastContext } from '../context/ToastContext';
import AnimatedPage from '../components/AnimatedPage';
import Breadcrumbs from '../components/Breadcrumbs';
import {
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  X,
  ShieldAlert,
  Package,
  ShoppingCart,
  Users,
  Search,
  UserCheck,
  UserMinus
} from 'lucide-react';

const AdminDashboard = () => {
  const { showToast } = useContext(ToastContext);

  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search filters
  const [prodSearch, setProdSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');

  // Product Form Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editProductId, setEditProductId] = useState(null);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [countInStock, setCountInStock] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // User Edit Modal state
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editUserId, setEditUserId] = useState(null);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userIsAdmin, setUserIsAdmin] = useState(false);
  const [userFormLoading, setUserFormLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: prods } = await API.get('/api/products');
      const { data: ords } = await API.get('/api/orders');
      const { data: usrList } = await API.get('/api/users');
      setProducts(prods);
      setOrders(ords.reverse());
      setUsers(usrList);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch admin data.');
      showToast('Error loading administrative data.', 'error');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setEditProductId(null);
    setName('');
    setPrice('');
    setImage('https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=60');
    setBrand('');
    setCategory('');
    setCountInStock('');
    setDescription('');
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditProductId(product._id);
    setName(product.name);
    setPrice(product.price);
    setImage(product.image);
    setBrand(product.brand);
    setCategory(product.category);
    setCountInStock(product.countInStock);
    setDescription(product.description);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await API.delete(`/api/products/${id}`);
        showToast('Product deleted successfully', 'success');
        fetchData();
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to delete product', 'error');
      }
    }
  };

  const handleDeliverOrder = async (id) => {
    try {
      await API.put(`/api/orders/${id}/deliver`);
      showToast('Order status set to Delivered', 'success');
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update delivery status', 'error');
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    const payload = {
      name,
      price: Number(price),
      image,
      brand,
      category,
      countInStock: Number(countInStock),
      description,
    };

    try {
      if (editProductId) {
        await API.put(`/api/products/${editProductId}`, payload);
        showToast('Product updated successfully', 'success');
      } else {
        await API.post('/api/products', payload);
        showToast('Product created successfully', 'success');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Form submission failed.');
      showToast('Product update failed.', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const openEditUserModal = (user) => {
    setEditUserId(user._id);
    setUserName(user.name);
    setUserEmail(user.email);
    setUserIsAdmin(user.isAdmin);
    setIsUserModalOpen(true);
  };

  const handleUserFormSubmit = async (e) => {
    e.preventDefault();
    setUserFormLoading(true);

    try {
      await API.put(`/api/users/${editUserId}`, {
        name: userName,
        email: userEmail,
        isAdmin: userIsAdmin,
      });
      showToast('User preferences saved successfully', 'success');
      setIsUserModalOpen(false);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update user', 'error');
    } finally {
      setUserFormLoading(false);
    }
  };

  const handleDeleteUser = async (user) => {
    if (user.email === 'admin@example.com') {
      showToast('Cannot delete the primary admin user account.', 'error');
      return;
    }

    if (window.confirm(`Are you sure you want to delete user "${user.name}"?`)) {
      try {
        await API.delete(`/api/users/${user._id}`);
        showToast('User directory updated successfully', 'success');
        fetchData();
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to delete user', 'error');
      }
    }
  };

  // Search logic
  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(prodSearch.toLowerCase()) ||
    p.category.toLowerCase().includes(prodSearch.toLowerCase()) ||
    p.brand.toLowerCase().includes(prodSearch.toLowerCase())
  );

  const filteredOrders = orders.filter(o =>
    o._id.toLowerCase().includes(orderSearch.toLowerCase()) ||
    (o.user?.name && o.user.name.toLowerCase().includes(orderSearch.toLowerCase()))
  );

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <AnimatedPage>
      <div className="bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 min-h-screen py-8 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

          <Breadcrumbs paths={[{ name: 'Admin Dashboard' }]} />

          <div className="flex items-center space-x-3">
            <ShieldAlert className="h-7 w-7 text-emerald-600" />
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Admin Command Center</h1>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/40 text-red-700 dark:text-red-400 p-3.5 rounded-xl text-xs text-center">
              {error}
            </div>
          )}

          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-250 dark:border-slate-800">
            <button
              onClick={() => setActiveTab('products')}
              className={`py-3 px-6 font-semibold text-xs border-b-2 transition-all flex items-center space-x-2 ${
                activeTab === 'products'
                  ? 'border-emerald-500 text-emerald-500 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
            >
              <Package className="h-4 w-4" />
              <span>Products CRUD</span>
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`py-3 px-6 font-semibold text-xs border-b-2 transition-all flex items-center space-x-2 ${
                activeTab === 'orders'
                  ? 'border-emerald-500 text-emerald-500 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
            >
              <ShoppingCart className="h-4 w-4" />
              <span>Manage Orders ({orders.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`py-3 px-6 font-semibold text-xs border-b-2 transition-all flex items-center space-x-2 ${
                activeTab === 'users'
                  ? 'border-emerald-500 text-emerald-500 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
            >
              <Users className="h-4 w-4" />
              <span>Manage Users ({users.length})</span>
            </button>
          </div>

          {/* TAB Content: PRODUCTS */}
          {activeTab === 'products' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-2xl shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
                <div className="flex-1 max-w-sm relative">
                  <input
                    type="text"
                    placeholder="Search catalog by name, category..."
                    value={prodSearch}
                    onChange={(e) => setProdSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/65 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 text-xs"
                  />
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                </div>

                <button
                  onClick={openAddModal}
                  className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-emerald-600 dark:hover:bg-emerald-550 font-bold uppercase tracking-wider py-2 px-4 rounded-lg text-xxs flex items-center justify-center space-x-1.5 shadow-sm transition-all"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add New Product</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800 text-left text-xs text-slate-600 dark:text-slate-300">
                  <thead className="bg-slate-50 dark:bg-slate-850 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-3.5">Product Details</th>
                      <th className="px-6 py-3.5">Category</th>
                      <th className="px-6 py-3.5">Price</th>
                      <th className="px-6 py-3.5">Inventory</th>
                      <th className="px-6 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredProducts.map((prod) => (
                      <tr key={prod._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="px-6 py-4 flex items-center space-x-3">
                          <img src={prod.image} alt={prod.name} className="w-10 h-10 object-cover rounded-lg bg-slate-100 dark:bg-slate-800" />
                          <div>
                            <div className="font-semibold text-slate-800 dark:text-white line-clamp-1">{prod.name}</div>
                            <div className="text-[10px] text-slate-400">Brand: {prod.brand}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4">{prod.category}</td>
                        <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">${prod.price.toFixed(2)}</td>
                        <td className="px-6 py-4">
                          {prod.countInStock > 0 ? (
                            <span className="text-xs text-emerald-500 font-bold">{prod.countInStock} items</span>
                          ) : (
                            <span className="text-xs text-red-500 font-extrabold">Out of Stock</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right space-x-3">
                          <button
                            onClick={() => openEditModal(prod)}
                            className="text-slate-400 hover:text-emerald-500 transition-colors"
                          >
                            <Edit2 className="h-4.5 w-4.5 inline" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod._id)}
                            className="text-slate-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="h-4.5 w-4.5 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB Content: ORDERS */}
          {activeTab === 'orders' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-2xl shadow-xs space-y-6">
              <div className="flex-1 max-w-sm relative">
                <input
                  type="text"
                  placeholder="Search orders by ID or customer..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/65 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 text-xs"
                />
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800 text-left text-xs text-slate-600 dark:text-slate-300">
                  <thead className="bg-slate-50 dark:bg-slate-850 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-3.5">Order ID</th>
                      <th className="px-6 py-3.5">Customer</th>
                      <th className="px-6 py-3.5">Date</th>
                      <th className="px-6 py-3.5">Total</th>
                      <th className="px-6 py-3.5">Paid</th>
                      <th className="px-6 py-3.5">Delivered</th>
                      <th className="px-6 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredOrders.map((ord) => (
                      <tr key={ord._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="px-6 py-4 font-mono text-xs uppercase text-slate-500 dark:text-slate-400">
                          {ord._id.substring(18)}
                        </td>
                        <td className="px-6 py-4 font-semibold text-slate-800 dark:text-white">
                          {ord.user?.name || 'Deleted Account'}
                        </td>
                        <td className="px-6 py-4">{new Date(ord.createdAt).toLocaleDateString()}</td>
                        <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">
                          ${ord.totalPrice.toFixed(2)}
                        </td>
                        <td className="px-6 py-4">
                          {ord.isPaid ? (
                            <span className="text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-2.5 py-1 rounded text-xxs font-bold uppercase">Paid</span>
                          ) : (
                            <span className="text-amber-600 bg-amber-50 dark:bg-amber-950/20 px-2.5 py-1 rounded text-xxs font-bold uppercase">Pending</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {ord.isDelivered ? (
                            <span className="text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-2.5 py-1 rounded text-xxs font-bold uppercase">Delivered</span>
                          ) : (
                            <span className="text-blue-600 bg-blue-50 dark:bg-blue-950/20 px-2.5 py-1 rounded text-xxs font-bold uppercase">In Transit</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          {!ord.isDelivered && ord.isPaid && (
                            <button
                              onClick={() => handleDeliverOrder(ord._id)}
                              className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-emerald-600 dark:hover:bg-emerald-550 font-bold uppercase tracking-wider py-1.5 px-3 rounded text-xxs transition-colors shadow-sm"
                            >
                              Mark Delivered
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB Content: USERS */}
          {activeTab === 'users' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-2xl shadow-xs space-y-6">
              <div className="flex-1 max-w-sm relative">
                <input
                  type="text"
                  placeholder="Search user profiles by name, email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/65 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-400 text-xs"
                />
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800 text-left text-xs text-slate-600 dark:text-slate-300">
                  <thead className="bg-slate-50 dark:bg-slate-850 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-3.5">User Identity</th>
                      <th className="px-6 py-3.5">Email</th>
                      <th className="px-6 py-3.5">Account Role</th>
                      <th className="px-6 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredUsers.map((user) => (
                      <tr key={user._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="px-6 py-4 font-semibold text-slate-800 dark:text-white">
                          {user.name}
                        </td>
                        <td className="px-6 py-4 font-mono text-slate-500 dark:text-slate-400">{user.email}</td>
                        <td className="px-6 py-4">
                          {user.isAdmin ? (
                            <span className="text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded text-[10px] font-semibold flex items-center space-x-1 w-fit">
                              <UserCheck className="h-3 w-3" />
                              <span>Administrator</span>
                            </span>
                          ) : (
                            <span className="text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-[10px] font-semibold flex items-center space-x-1 w-fit">
                              <UserMinus className="h-3 w-3" />
                              <span>Customer</span>
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right space-x-3">
                          <button
                            onClick={() => openEditUserModal(user)}
                            className="text-slate-400 hover:text-emerald-500 transition-colors"
                          >
                            <Edit2 className="h-4.5 w-4.5 inline" />
                          </button>
                          <button
                            onClick={() => handleDeleteUser(user)}
                            className="text-slate-400 hover:text-red-500 transition-colors"
                            disabled={user.email === 'admin@example.com'}
                          >
                            <Trash2 className="h-4.5 w-4.5 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* CREATE / EDIT PRODUCT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-xl overflow-hidden border border-slate-200 dark:border-slate-800 transition-colors duration-300">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-850 bg-slate-50 dark:bg-slate-950">
              <h3 className="font-bold text-slate-800 dark:text-white text-sm">{editProductId ? 'Edit Product Details' : 'Add New Product'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-655">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/40 text-red-700 dark:text-red-400 px-4 py-2.5 rounded-lg text-xs">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg p-2.5 text-xs text-slate-850 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-450"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg p-2.5 text-xs text-slate-850 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-450"
                  />
                </div>

                <div>
                  <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Stock Count</label>
                  <input
                    type="number"
                    required
                    value={countInStock}
                    onChange={(e) => setCountInStock(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg p-2.5 text-xs text-slate-850 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-450"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Brand</label>
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg p-2.5 text-xs text-slate-850 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-450"
                  />
                </div>

                <div>
                  <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Category</label>
                  <input
                    type="text"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg p-2.5 text-xs text-slate-850 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-450"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Image URL</label>
                <input
                  type="text"
                  required
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg p-2.5 text-xs text-slate-850 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-450"
                />
              </div>

              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Description</label>
                <textarea
                  rows="3"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg p-2.5 text-xs text-slate-850 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-450 resize-none"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold uppercase tracking-wider py-2 px-4 rounded text-xxs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="bg-slate-900 hover:bg-emerald-600 dark:bg-white dark:hover:bg-emerald-50 text-white dark:text-slate-900 font-bold uppercase tracking-wider py-2 px-4 rounded text-xxs transition-all"
                >
                  {formLoading ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT USER ROLE MODAL */}
      {isUserModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-xl overflow-hidden border border-slate-200 dark:border-slate-800 transition-colors duration-300">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-850 bg-slate-50 dark:bg-slate-950">
              <h3 className="font-bold text-slate-800 dark:text-white text-sm">Update User Profile</h3>
              <button onClick={() => setIsUserModalOpen(false)} className="text-slate-400 hover:text-slate-655">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleUserFormSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">User Full Name</label>
                <input
                  type="text"
                  required
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg p-2.5 text-xs text-slate-850 dark:text-slate-200 focus:outline-none focus:ring-1"
                />
              </div>

              <div>
                <label className="block text-xxs font-bold uppercase text-slate-400 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-lg p-2.5 text-xs text-slate-850 dark:text-slate-200 focus:outline-none focus:ring-1"
                />
              </div>

              <div className="flex items-center space-x-2.5 pt-2">
                <input
                  type="checkbox"
                  id="isAdmin"
                  checked={userIsAdmin}
                  onChange={(e) => setUserIsAdmin(e.target.checked)}
                  disabled={userEmail === 'admin@example.com'}
                  className="rounded border-slate-300 dark:border-slate-700 text-emerald-500 focus:ring-emerald-400 h-4.5 w-4.5"
                />
                <label htmlFor="isAdmin" className="text-xs font-bold text-slate-700 dark:text-slate-350 cursor-pointer">
                  System Administrative privileges
                </label>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800 mt-6">
                <button
                  type="button"
                  onClick={() => setIsUserModalOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold uppercase tracking-wider py-2 px-4 rounded text-xxs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={userFormLoading}
                  className="bg-slate-900 hover:bg-emerald-600 dark:bg-white dark:hover:bg-emerald-50 text-white dark:text-slate-900 font-bold uppercase tracking-wider py-2 px-4 rounded text-xxs transition-all"
                >
                  {userFormLoading ? 'Saving...' : 'Save Settings'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AnimatedPage>
  );
};

export default AdminDashboard;
