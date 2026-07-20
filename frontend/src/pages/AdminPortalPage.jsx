import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { 
  Sparkles, Plus, Trash2, Edit, RefreshCw, LogOut, LayoutDashboard, 
  UtensilsCrossed, BarChart3, Settings, ShieldAlert, ArrowRight, Check, Eye,
  Star, Store, Users, DollarSign, ShoppingBag, ShieldCheck, Power, Search,
  ChevronRight, X
} from 'lucide-react';
import api from '../services/api';

const AdminPortalPage = () => {
  const { user, logout } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const isAdmin = user?.role === 'admin';

  // Core Data States
  const [allRestaurants, setAllRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Tab State: 'overview' | 'restaurants' | 'menu' | 'orders' | 'users' | 'register'
  const [activeTab, setActiveTab] = useState(isAdmin ? 'overview' : 'menu');

  // Modals & Selection States
  const [selectedReview, setSelectedReview] = useState(null);
  const [editingRestaurant, setEditingRestaurant] = useState(null);
  const [editingMenuItem, setEditingMenuItem] = useState(null);

  // Search/Filter States
  const [restaurantSearch, setRestaurantSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  // Register restaurant form states
  const [restName, setRestName] = useState('');
  const [restCuisine, setRestCuisine] = useState('');
  const [restAddress, setRestAddress] = useState('');
  const [restDescription, setRestDescription] = useState('');
  const [restImage, setRestImage] = useState('');

  // Add/Edit menu item form states
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemCategory, setItemCategory] = useState('Main Course');
  const [itemVeg, setItemVeg] = useState(false);
  const [itemImage, setItemImage] = useState('');
  const [itemDescription, setItemDescription] = useState('');
  const [generatingDescription, setGeneratingDescription] = useState(false);
  const [submittingItem, setSubmittingItem] = useState(false);

  useEffect(() => {
    initPortalData();
  }, []);

  // Live order refresh interval
  useEffect(() => {
    if (!selectedRestaurant) return;
    const interval = setInterval(() => {
      fetchOrders(selectedRestaurant._id);
    }, 10000);
    return () => clearInterval(interval);
  }, [selectedRestaurant]);

  const initPortalData = async () => {
    setLoading(true);
    try {
      if (isAdmin) {
        await Promise.all([fetchAllRestaurants(), fetchAllUsers()]);
      } else {
        await fetchOwnerRestaurant();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllRestaurants = async () => {
    try {
      const res = await api.get('/api/restaurants');
      if (res.data?.success) {
        const list = res.data.data;
        setAllRestaurants(list);
        if (list.length > 0 && !selectedRestaurant) {
          setSelectedRestaurant(list[0]);
          fetchMenuItems(list[0]._id);
          fetchOrders(list[0]._id);
        }
      }
    } catch (err) {
      console.error('Fetch all restaurants error:', err);
    }
  };

  const fetchOwnerRestaurant = async () => {
    try {
      const res = await api.get('/api/restaurants/my');
      if (res.data?.success && res.data.data.length > 0) {
        const myRest = res.data.data[0];
        setAllRestaurants(res.data.data);
        setSelectedRestaurant(myRest);
        fetchMenuItems(myRest._id);
        fetchOrders(myRest._id);
      } else {
        setActiveTab('register');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const res = await api.get('/api/auth/users');
      if (res.data?.success) {
        setUsersList(res.data.data);
      }
    } catch (err) {
      console.error('Fetch users error:', err);
    }
  };

  const fetchMenuItems = async (restId) => {
    try {
      const res = await api.get(`/api/menu/restaurant/${restId}`);
      if (res.data?.success) {
        setMenuItems(res.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchOrders = async (restId) => {
    try {
      const res = await api.get(`/api/orders/restaurant/${restId}`);
      if (res.data?.success) {
        setOrders(res.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectRestaurant = (rest) => {
    setSelectedRestaurant(rest);
    fetchMenuItems(rest._id);
    fetchOrders(rest._id);
  };

  // Restaurant Actions
  const handleRegisterRestaurant = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/api/restaurants', {
        name: restName,
        cuisine: restCuisine,
        address: restAddress,
        description: restDescription,
        image: restImage || undefined
      });
      if (res.data?.success) {
        showToast('Restaurant registered successfully!', 'success');
        const newRest = res.data.data;
        setSelectedRestaurant(newRest);
        if (isAdmin) fetchAllRestaurants();
        else fetchOwnerRestaurant();
        setRestName('');
        setRestCuisine('');
        setRestAddress('');
        setRestDescription('');
        setRestImage('');
        setActiveTab('menu');
      }
    } catch (err) {
      console.error(err);
      showToast('Registration failed.', 'error');
    }
  };

  const handleUpdateRestaurant = async (e) => {
    e.preventDefault();
    if (!editingRestaurant) return;
    try {
      const res = await api.put(`/api/restaurants/${editingRestaurant._id}`, editingRestaurant);
      if (res.data?.success) {
        showToast('Restaurant updated successfully!', 'success');
        if (isAdmin) fetchAllRestaurants();
        else fetchOwnerRestaurant();
        if (selectedRestaurant?._id === editingRestaurant._id) {
          setSelectedRestaurant(res.data.data);
        }
        setEditingRestaurant(null);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to update restaurant', 'error');
    }
  };

  const handleDeleteRestaurant = async (restId, restName) => {
    if (!window.confirm(`Are you sure you want to delete "${restName}"? This action cannot be undone.`)) return;
    try {
      const res = await api.delete(`/api/restaurants/${restId}`);
      if (res.data?.success) {
        showToast(`Restaurant "${restName}" deleted`, 'info');
        if (isAdmin) fetchAllRestaurants();
        else fetchOwnerRestaurant();
        if (selectedRestaurant?._id === restId) {
          setSelectedRestaurant(null);
        }
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to delete restaurant', 'error');
    }
  };

  const handleToggleRestaurantStatus = async (rest) => {
    try {
      const updatedStatus = !rest.isOpen;
      const res = await api.put(`/api/restaurants/${rest._id}`, { isOpen: updatedStatus });
      if (res.data?.success) {
        showToast(`Restaurant is now ${updatedStatus ? 'OPEN' : 'CLOSED'}`, 'info');
        if (isAdmin) fetchAllRestaurants();
        else fetchOwnerRestaurant();
        if (selectedRestaurant?._id === rest._id) {
          setSelectedRestaurant(res.data.data);
        }
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to change status', 'error');
    }
  };

  // AI Description Generator
  const handleAiGenerateDescription = async (isEdit = false) => {
    const targetName = isEdit ? editingMenuItem.name : itemName;
    const targetCat = isEdit ? editingMenuItem.category : itemCategory;
    const targetVeg = isEdit ? editingMenuItem.isVegetarian : itemVeg;

    if (!targetName) {
      showToast('Please type a dish name first.', 'info');
      return;
    }
    setGeneratingDescription(true);
    try {
      const res = await api.post('/api/ai/description', {
        name: targetName,
        category: targetCat,
        isVegetarian: targetVeg
      });
      if (res.data?.success) {
        if (isEdit) {
          setEditingMenuItem(prev => ({ ...prev, description: res.data.data.description }));
        } else {
          setItemDescription(res.data.data.description);
        }
        showToast('AI Description generated!', 'success');
      }
    } catch (err) {
      console.error(err);
      showToast('AI Generation fallback applied.', 'info');
      const fallback = 'Chef\'s special selection cooked with high-quality ingredients and signature spices.';
      if (isEdit) setEditingMenuItem(prev => ({ ...prev, description: fallback }));
      else setItemDescription(fallback);
    } finally {
      setGeneratingDescription(false);
    }
  };

  // Menu Item Actions
  const handleAddMenuItem = async (e) => {
    e.preventDefault();
    if (!selectedRestaurant) {
      showToast('Please select or register a restaurant first', 'error');
      return;
    }

    setSubmittingItem(true);
    try {
      const res = await api.post('/api/menu', {
        restaurantId: selectedRestaurant._id,
        name: itemName,
        price: Number(itemPrice),
        category: itemCategory,
        isVegetarian: itemVeg,
        description: itemDescription,
        image: itemImage || undefined
      });
      if (res.data?.success) {
        showToast('Menu item added successfully!', 'success');
        setItemName('');
        setItemPrice('');
        setItemDescription('');
        setItemImage('');
        fetchMenuItems(selectedRestaurant._id);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to add menu item', 'error');
    } finally {
      setSubmittingItem(false);
    }
  };

  const handleUpdateMenuItem = async (e) => {
    e.preventDefault();
    if (!editingMenuItem) return;
    try {
      const res = await api.put(`/api/menu/${editingMenuItem._id}`, {
        name: editingMenuItem.name,
        price: Number(editingMenuItem.price),
        category: editingMenuItem.category,
        isVegetarian: editingMenuItem.isVegetarian,
        description: editingMenuItem.description,
        image: editingMenuItem.image
      });
      if (res.data?.success) {
        showToast('Menu item updated!', 'success');
        fetchMenuItems(selectedRestaurant._id);
        setEditingMenuItem(null);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to update menu item', 'error');
    }
  };

  const handleDeleteMenuItem = async (itemId) => {
    if (!window.confirm("Are you sure you want to delete this menu item?")) return;
    try {
      const res = await api.delete(`/api/menu/${itemId}`);
      if (res.data?.success) {
        showToast('Menu item deleted');
        fetchMenuItems(selectedRestaurant._id);
      }
    } catch (err) {
      console.error(err);
      showToast('Delete failed', 'error');
    }
  };

  // Order Actions
  const handleUpdateOrderStatus = async (orderId, nextStatus) => {
    try {
      const res = await api.put(`/api/orders/${orderId}/status`, { status: nextStatus });
      if (res.data?.success) {
        showToast(`Order status updated to ${nextStatus}`, 'success');
        fetchOrders(selectedRestaurant._id);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to update status', 'error');
    }
  };

  // User Actions
  const handleUpdateUserRole = async (userId, newRole) => {
    try {
      const res = await api.put(`/api/auth/users/${userId}/role`, { role: newRole });
      if (res.data?.success) {
        showToast(`User role updated to ${newRole.toUpperCase()}`, 'success');
        fetchAllUsers();
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to update user role', 'error');
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete user "${userName}"?`)) return;
    try {
      const res = await api.delete(`/api/auth/users/${userId}`);
      if (res.data?.success) {
        showToast(`User "${userName}" deleted`, 'info');
        fetchAllUsers();
      }
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to delete user', 'error');
    }
  };

  // Computed Stats for Overview
  const totalRevenue = orders.reduce((sum, o) => sum + (o.status !== 'cancelled' ? o.totalAmount : 0), 0);
  const pendingOrdersCount = orders.filter(o => o.status === 'placed' || o.status === 'cooking').length;

  const filteredRestaurants = allRestaurants.filter(r => 
    r.name.toLowerCase().includes(restaurantSearch.toLowerCase()) ||
    r.cuisine.toLowerCase().includes(restaurantSearch.toLowerCase())
  );

  const filteredUsers = usersList.filter(u =>
    u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.role.toLowerCase().includes(userSearch.toLowerCase())
  );

  const filteredOrders = orders.filter(o => {
    if (orderStatusFilter === 'all') return true;
    return o.status === orderStatusFilter;
  });

  return (
    <div className="bg-[#0F172A] text-[#dae2fd] min-h-screen flex font-sans select-none">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border-subtle bg-surface-container flex flex-col p-6 shrink-0 z-10">
        <div className="mb-8">
          <div className="flex items-center gap-2">
            <h1 className="font-display text-lg font-black text-white">Food Genie AI</h1>
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
              isAdmin ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'bg-primary/20 text-primary border border-primary/30'
            }`}>
              {isAdmin ? 'Super Admin' : 'Owner'}
            </span>
          </div>
          <p className="text-[10px] text-on-surface-variant tracking-wider uppercase mt-1">AI Platform Control</p>
        </div>

        {/* Restaurant Switcher for Admins */}
        {isAdmin && allRestaurants.length > 0 && (
          <div className="mb-6 p-3 bg-surface-container/60 border border-border-subtle rounded-xl space-y-1.5">
            <label className="text-[9px] font-bold text-on-surface-variant uppercase flex items-center gap-1">
              <Store className="h-3 w-3 text-primary" /> Select Active Kitchen
            </label>
            <select
              value={selectedRestaurant?._id || ''}
              onChange={(e) => {
                const rest = allRestaurants.find(r => r._id === e.target.value);
                if (rest) handleSelectRestaurant(rest);
              }}
              className="w-full bg-background border border-border-subtle rounded-lg p-2 text-xs text-white focus:outline-none focus:border-primary truncate"
            >
              {allRestaurants.map(r => (
                <option key={r._id} value={r._id}>
                  {r.name} ({r.cuisine})
                </option>
              ))}
            </select>
          </div>
        )}

        <nav className="flex-grow flex flex-col gap-2">
          {isAdmin && (
            <button 
              onClick={() => setActiveTab('overview')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left transition-all ${
                activeTab === 'overview' ? 'bg-primary/20 text-primary border-l-4 border-primary' : 'text-on-surface-variant hover:bg-white/5'
              }`}
            >
              <BarChart3 className="h-5 w-5" />
              Platform Overview
            </button>
          )}

          {isAdmin && (
            <button 
              onClick={() => setActiveTab('restaurants')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left transition-all ${
                activeTab === 'restaurants' ? 'bg-primary/20 text-primary border-l-4 border-primary' : 'text-on-surface-variant hover:bg-white/5'
              }`}
            >
              <Store className="h-5 w-5" />
              Restaurants ({allRestaurants.length})
            </button>
          )}

          <button 
            onClick={() => setActiveTab('menu')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left transition-all ${
              activeTab === 'menu' ? 'bg-primary/20 text-primary border-l-4 border-primary' : 'text-on-surface-variant hover:bg-white/5'
            }`}
          >
            <UtensilsCrossed className="h-5 w-5" />
            Menu Management
          </button>

          <button 
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left transition-all ${
              activeTab === 'orders' ? 'bg-primary/20 text-primary border-l-4 border-primary' : 'text-on-surface-variant hover:bg-white/5'
            }`}
          >
            <LayoutDashboard className="h-5 w-5" />
            Orders Panel ({pendingOrdersCount > 0 && <span className="ml-auto bg-primary text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">{pendingOrdersCount}</span>})
          </button>

          {isAdmin && (
            <button 
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left transition-all ${
                activeTab === 'users' ? 'bg-primary/20 text-primary border-l-4 border-primary' : 'text-on-surface-variant hover:bg-white/5'
              }`}
            >
              <Users className="h-5 w-5" />
              User Accounts
            </button>
          )}

          <button 
            onClick={() => setActiveTab('register')}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left transition-all ${
              activeTab === 'register' ? 'bg-primary/20 text-primary border-l-4 border-primary' : 'text-on-surface-variant hover:bg-white/5'
            }`}
          >
            <Plus className="h-5 w-5 text-accent-green" />
            Add Restaurant
          </button>

          <button 
            onClick={() => navigate('/ai-lab')}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left transition-all text-on-surface-variant hover:bg-white/5 hover:text-white"
          >
            <Sparkles className="h-5 w-5 text-secondary fill-current" />
            AI Lab Insights
          </button>
        </nav>

        <div className="border-t border-border-subtle pt-6 space-y-4">
          <div className="text-xs text-on-surface-variant">
            <p className="font-semibold text-white truncate">{user?.name}</p>
            <p className="text-[10px] opacity-70 truncate">{user?.email}</p>
          </div>
          <button 
            onClick={logout}
            className="flex items-center gap-2 text-xs font-semibold text-red-400 hover:text-red-300 transition-colors w-full text-left"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-y-auto max-h-screen">
        <header className="sticky top-0 bg-background/80 backdrop-blur-xl border-b border-border-subtle p-6 flex justify-between items-center z-10 shrink-0">
          <div>
            <h1 className="font-display text-xl text-white capitalize">
              {activeTab === 'overview' ? 'Platform Executive Dashboard' : 
               activeTab === 'restaurants' ? 'Manage System Restaurants' :
               activeTab === 'users' ? 'User & Role Management' :
               activeTab === 'register' ? 'Register New Restaurant' : 
               `${activeTab} Management`}
            </h1>
            {selectedRestaurant && (
              <p className="text-xs text-on-surface-variant mt-0.5">
                Active Selection: <strong className="text-white">{selectedRestaurant.name}</strong> ({selectedRestaurant.cuisine})
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={initPortalData}
              className="p-2 bg-surface-container hover:bg-white/10 rounded-lg text-on-surface-variant hover:text-white transition-colors"
              title="Refresh Data"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="p-6 md:p-12 flex-grow max-w-7xl w-full mx-auto space-y-8">
          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : activeTab === 'overview' && isAdmin ? (
            /* PLATFORM OVERVIEW DASHBOARD */
            <div className="space-y-8">
              {/* Analytics Metric Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="glass-card p-6 rounded-2xl border border-border-subtle flex items-center gap-4">
                  <div className="p-3.5 rounded-xl bg-primary/20 text-primary">
                    <Store className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-on-surface-variant">Total Restaurants</p>
                    <p className="text-2xl font-black text-white">{allRestaurants.length}</p>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-2xl border border-border-subtle flex items-center gap-4">
                  <div className="p-3.5 rounded-xl bg-accent-green/20 text-accent-green">
                    <DollarSign className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-on-surface-variant">Platform Revenue</p>
                    <p className="text-2xl font-black text-white">₹{totalRevenue.toLocaleString()}</p>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-2xl border border-border-subtle flex items-center gap-4">
                  <div className="p-3.5 rounded-xl bg-secondary/20 text-secondary">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-on-surface-variant">Total Orders</p>
                    <p className="text-2xl font-black text-white">{orders.length}</p>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-2xl border border-border-subtle flex items-center gap-4">
                  <div className="p-3.5 rounded-xl bg-purple-500/20 text-purple-400">
                    <Users className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-on-surface-variant">Registered Users</p>
                    <p className="text-2xl font-black text-white">{usersList.length}</p>
                  </div>
                </div>
              </div>

              {/* Quick Actions Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass-card p-6 rounded-2xl border border-border-subtle space-y-4">
                  <h3 className="font-display text-sm text-white uppercase tracking-wider flex items-center gap-2">
                    <Store className="h-4 w-4 text-primary" /> Active Restaurants Summary
                  </h3>
                  <div className="space-y-3">
                    {allRestaurants.slice(0, 5).map(rest => (
                      <div key={rest._id} className="flex justify-between items-center bg-surface-container/50 p-3 rounded-xl border border-border-subtle/50">
                        <div>
                          <p className="font-bold text-xs text-white">{rest.name}</p>
                          <p className="text-[10px] text-on-surface-variant">{rest.address}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            rest.isOpen ? 'bg-accent-green/20 text-accent-green' : 'bg-red-500/20 text-red-400'
                          }`}>
                            {rest.isOpen ? 'OPEN' : 'CLOSED'}
                          </span>
                          <button
                            onClick={() => {
                              handleSelectRestaurant(rest);
                              setActiveTab('menu');
                            }}
                            className="p-1 text-primary hover:underline text-xs flex items-center"
                          >
                            Manage <ChevronRight className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-card p-6 rounded-2xl border border-border-subtle space-y-4">
                  <h3 className="font-display text-sm text-white uppercase tracking-wider flex items-center gap-2">
                    <LayoutDashboard className="h-4 w-4 text-secondary" /> Recent Live Orders
                  </h3>
                  <div className="space-y-3">
                    {orders.slice(0, 5).map(ord => (
                      <div key={ord._id} className="flex justify-between items-center bg-surface-container/50 p-3 rounded-xl border border-border-subtle/50 text-xs">
                        <div>
                          <p className="font-mono font-bold text-white">#{ord._id.substring(ord._id.length - 6).toUpperCase()}</p>
                          <p className="text-[10px] text-on-surface-variant">{ord.items.length} items • ₹{ord.totalAmount}</p>
                        </div>
                        <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-primary/20 text-primary border border-primary/30">
                          {ord.status}
                        </span>
                      </div>
                    ))}
                    {orders.length === 0 && <p className="text-xs text-on-surface-variant">No orders recorded yet.</p>}
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === 'restaurants' && isAdmin ? (
            /* RESTAURANT MANAGER TAB */
            <div className="space-y-6">
              <div className="flex justify-between items-center gap-4">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-on-surface-variant" />
                  <input
                    type="text"
                    value={restaurantSearch}
                    onChange={(e) => setRestaurantSearch(e.target.value)}
                    placeholder="Search restaurants by name or cuisine..."
                    className="w-full bg-surface-container border border-border-subtle rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-primary"
                  />
                </div>
                <button
                  onClick={() => setActiveTab('register')}
                  className="py-2 px-4 bg-primary text-white font-semibold rounded-xl text-xs flex items-center gap-2 shadow-md hover:bg-primary/90"
                >
                  <Plus className="h-4 w-4" /> Add Restaurant
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredRestaurants.map(rest => (
                  <div key={rest._id} className="glass-card rounded-2xl border border-border-subtle overflow-hidden flex flex-col">
                    <div className="h-32 bg-surface-container relative">
                      <img 
                        src={rest.image || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop"} 
                        alt={rest.name}
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={() => handleToggleRestaurantStatus(rest)}
                        className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-md ${
                          rest.isOpen ? 'bg-accent-green text-black' : 'bg-red-500 text-white'
                        }`}
                      >
                        <Power className="h-3 w-3" /> {rest.isOpen ? 'OPEN' : 'CLOSED'}
                      </button>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex justify-between items-start">
                          <h3 className="font-display text-base font-bold text-white">{rest.name}</h3>
                          <span className="text-[10px] text-primary bg-primary/10 px-2 py-0.5 rounded font-bold">{rest.cuisine}</span>
                        </div>
                        <p className="text-xs text-on-surface-variant mt-1 line-clamp-2">{rest.description}</p>
                        <p className="text-[10px] text-on-surface-variant/70 mt-2 font-mono">{rest.address}</p>
                      </div>

                      <div className="flex items-center gap-2 border-t border-border-subtle pt-4">
                        <button
                          onClick={() => {
                            handleSelectRestaurant(rest);
                            setActiveTab('menu');
                          }}
                          className="flex-1 py-1.5 bg-primary/20 hover:bg-primary/30 text-primary text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1"
                        >
                          <UtensilsCrossed className="h-3.5 w-3.5" /> Manage Menu
                        </button>
                        <button
                          onClick={() => setEditingRestaurant({ ...rest })}
                          className="p-2 bg-surface-container hover:bg-white/10 text-on-surface-variant hover:text-white rounded-lg transition-colors"
                          title="Edit Details"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteRestaurant(rest._id, rest.name)}
                          className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"
                          title="Delete Restaurant"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeTab === 'users' && isAdmin ? (
            /* USER & ROLE MANAGEMENT TAB */
            <div className="glass-card p-6 rounded-2xl border border-border-subtle space-y-6">
              <div className="flex justify-between items-center gap-4">
                <h3 className="font-display text-sm text-white uppercase tracking-wider">Registered System Users ({usersList.length})</h3>
                <div className="relative max-w-xs w-full">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-on-surface-variant" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search users..."
                    className="w-full bg-surface-container border border-border-subtle rounded-lg pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-border-subtle text-on-surface-variant uppercase tracking-wider text-[10px]">
                      <th className="pb-3 font-semibold">User</th>
                      <th className="pb-3 font-semibold">Email Address</th>
                      <th className="pb-3 font-semibold">Current Role</th>
                      <th className="pb-3 font-semibold">Change Role</th>
                      <th className="pb-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map(u => (
                      <tr key={u._id} className="border-b border-border-subtle/50 hover:bg-white/5 transition-colors">
                        <td className="py-3 font-bold text-white">{u.name}</td>
                        <td className="py-3 text-on-surface-variant font-mono">{u.email}</td>
                        <td className="py-3">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            u.role === 'admin' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
                            u.role === 'restaurant' ? 'bg-primary/20 text-primary border border-primary/30' :
                            'bg-accent-green/20 text-accent-green border border-accent-green/30'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3">
                          <select
                            value={u.role}
                            onChange={(e) => handleUpdateUserRole(u._id, e.target.value)}
                            className="bg-surface-container border border-border-subtle rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-primary"
                          >
                            <option value="customer">Customer</option>
                            <option value="restaurant">Restaurant Owner</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => handleDeleteUser(u._id, u.name)}
                            className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded transition-colors"
                            title="Delete User"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === 'register' ? (
            /* REGISTER RESTAURANT FORM */
            <div className="glass-card max-w-2xl mx-auto p-8 rounded-2xl border border-border-subtle space-y-6">
              <h2 className="font-display text-lg text-white">Register New Restaurant</h2>
              <p className="text-xs text-on-surface-variant">Setup kitchen profile before managing menu items and accepting customer orders.</p>

              <form onSubmit={handleRegisterRestaurant} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-on-surface-variant uppercase">Restaurant Name</label>
                    <input
                      value={restName}
                      onChange={(e) => setRestName(e.target.value)}
                      className="w-full bg-surface-container border border-border-subtle rounded-lg p-3 text-xs text-on-surface focus:outline-none focus:border-primary"
                      placeholder="e.g. Luminary Bistro"
                      type="text"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-on-surface-variant uppercase">Cuisine Type</label>
                    <input
                      value={restCuisine}
                      onChange={(e) => setRestCuisine(e.target.value)}
                      className="w-full bg-surface-container border border-border-subtle rounded-lg p-3 text-xs text-on-surface focus:outline-none focus:border-primary"
                      placeholder="e.g. Italian, Modern Fusion"
                      type="text"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-on-surface-variant uppercase">Full Address</label>
                  <input
                    value={restAddress}
                    onChange={(e) => setRestAddress(e.target.value)}
                    className="w-full bg-surface-container border border-border-subtle rounded-lg p-3 text-xs text-on-surface focus:outline-none focus:border-primary"
                    placeholder="e.g. 452 Innovation Drive, Tech District"
                    type="text"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-on-surface-variant uppercase">Banner Image URL (Optional)</label>
                  <input
                    value={restImage}
                    onChange={(e) => setRestImage(e.target.value)}
                    className="w-full bg-surface-container border border-border-subtle rounded-lg p-3 text-xs text-on-surface focus:outline-none focus:border-primary"
                    placeholder="https://images.unsplash.com/..."
                    type="text"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-on-surface-variant uppercase">Description</label>
                  <textarea
                    value={restDescription}
                    onChange={(e) => setRestDescription(e.target.value)}
                    className="w-full bg-surface-container border border-border-subtle rounded-lg p-3 text-xs text-on-surface focus:outline-none focus:border-primary resize-none"
                    placeholder="Brief description about your hospitality concept..."
                    rows="3"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-gradient-to-r from-[#8B5CF6] to-[#F97316] text-white font-semibold rounded-lg text-xs shadow-md"
                >
                  Register Kitchen
                </button>
              </form>
            </div>
          ) : activeTab === 'menu' ? (
            /* MENU MANAGEMENT PANEL */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Form: Add Menu Item */}
              <div className="lg:col-span-4 glass-card p-6 rounded-2xl border border-border-subtle space-y-6">
                <h3 className="font-display text-sm text-white uppercase tracking-wider">Add Menu Item</h3>
                
                <form onSubmit={handleAddMenuItem} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-on-surface-variant uppercase">Dish Name</label>
                    <input
                      value={itemName}
                      onChange={(e) => setItemName(e.target.value)}
                      className="w-full bg-surface-container border border-border-subtle rounded-lg p-2.5 text-xs text-on-surface focus:outline-none focus:border-primary"
                      placeholder="e.g. Wagyu Truffle Burger"
                      type="text"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-on-surface-variant uppercase">Price (₹)</label>
                      <input
                        value={itemPrice}
                        onChange={(e) => setItemPrice(e.target.value)}
                        className="w-full bg-surface-container border border-border-subtle rounded-lg p-2.5 text-xs text-on-surface focus:outline-none focus:border-primary"
                        placeholder="350"
                        type="number"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-on-surface-variant uppercase">Category</label>
                      <select
                        value={itemCategory}
                        onChange={(e) => setItemCategory(e.target.value)}
                        className="w-full bg-surface-container border border-border-subtle rounded-lg p-2.5 text-xs text-on-surface focus:outline-none focus:border-primary"
                      >
                        <option value="Starters">Starters</option>
                        <option value="Main Course">Main Course</option>
                        <option value="Power Bowls">Power Bowls</option>
                        <option value="Desserts">Desserts</option>
                        <option value="Refreshments">Refreshments</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={itemVeg}
                      onChange={(e) => setItemVeg(e.target.checked)}
                      id="vegCheckbox"
                      className="w-4 h-4 rounded border-border-subtle bg-surface-container text-primary"
                    />
                    <label htmlFor="vegCheckbox" className="text-xs text-on-surface-variant cursor-pointer">Vegetarian Dish</label>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-on-surface-variant uppercase">Image URL (Optional)</label>
                    <input
                      value={itemImage}
                      onChange={(e) => setItemImage(e.target.value)}
                      className="w-full bg-surface-container border border-border-subtle rounded-lg p-2.5 text-xs text-on-surface focus:outline-none focus:border-primary"
                      placeholder="https://images.unsplash.com/..."
                      type="text"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-bold text-on-surface-variant uppercase">Description</label>
                      <button
                        type="button"
                        onClick={() => handleAiGenerateDescription(false)}
                        disabled={generatingDescription}
                        className="text-[10px] font-bold text-primary hover:underline flex items-center gap-1"
                      >
                        {generatingDescription ? (
                          <RefreshCw className="h-3 w-3 animate-spin" />
                        ) : (
                          <Sparkles className="h-3 w-3 fill-current" />
                        )}
                        Generate with AI
                      </button>
                    </div>
                    <textarea
                      value={itemDescription}
                      onChange={(e) => setItemDescription(e.target.value)}
                      className="w-full bg-surface-container border border-border-subtle rounded-lg p-2.5 text-xs text-on-surface focus:outline-none focus:border-primary resize-none"
                      placeholder="Dish attributes and sensory details..."
                      rows="3"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingItem}
                    className="w-full py-2.5 bg-gradient-to-r from-[#8B5CF6] to-[#F97316] text-white font-semibold rounded-lg text-xs"
                  >
                    {submittingItem ? 'Saving...' : 'Add to Menu'}
                  </button>
                </form>
              </div>

              {/* Right Table: Menu items list */}
              <div className="lg:col-span-8 glass-card p-6 rounded-2xl border border-border-subtle space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-display text-sm text-white uppercase tracking-wider">Current Menu ({menuItems.length} items)</h3>
                </div>
                
                {menuItems.length === 0 ? (
                  <p className="text-xs text-on-surface-variant py-8 text-center">No menu items registered yet. Use the left panel to add.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="border-b border-border-subtle text-on-surface-variant uppercase tracking-wider text-[10px]">
                          <th className="pb-3 font-semibold">Dish</th>
                          <th className="pb-3 font-semibold">Category</th>
                          <th className="pb-3 font-semibold">Veg</th>
                          <th className="pb-3 font-semibold">Price</th>
                          <th className="pb-3 font-semibold text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {menuItems.map((item) => (
                          <tr key={item._id} className="border-b border-border-subtle/50 hover:bg-white/5 transition-colors">
                            <td className="py-4 pr-3 flex items-center gap-3">
                              <img className="w-10 h-10 object-cover rounded-lg shrink-0" alt={item.name} src={item.image} />
                              <div>
                                <p className="font-semibold text-white">{item.name}</p>
                                <p className="text-[10px] text-on-surface-variant truncate max-w-[180px]">{item.description}</p>
                              </div>
                            </td>
                            <td className="py-4 text-on-surface-variant">{item.category}</td>
                            <td className="py-4">
                              {item.isVegetarian ? (
                                <span className="text-accent-green font-bold">Veg</span>
                              ) : (
                                <span className="text-on-surface-variant font-bold">Non-Veg</span>
                              )}
                            </td>
                            <td className="py-4 text-primary font-bold">₹{item.price}</td>
                            <td className="py-4 text-right space-x-2">
                              <button 
                                onClick={() => setEditingMenuItem({ ...item })}
                                className="p-1.5 hover:bg-white/10 text-on-surface-variant hover:text-white rounded transition-colors"
                                title="Edit Dish"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => handleDeleteMenuItem(item._id)}
                                className="p-1.5 hover:bg-red-500/20 text-red-400 rounded transition-colors"
                                title="Delete Dish"
                              >
                                <Trash2 className="h-4 w-4" />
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
          ) : (
            /* ORDERS PANEL - LIVE ORDER MANAGEMENT TABLE */
            <div className="glass-card p-6 rounded-2xl border border-border-subtle space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="font-display text-sm text-white uppercase tracking-wider">Live Orders ({filteredOrders.length})</h3>
                  <span className="text-[10px] text-primary font-bold animate-pulse flex items-center gap-1 mt-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary inline-block"></span> Live Polling Active (10s)
                  </span>
                </div>

                {/* Status Filter Buttons */}
                <div className="flex items-center gap-1 bg-surface-container p-1 rounded-xl border border-border-subtle text-xs">
                  {['all', 'placed', 'cooking', 'out_for_delivery', 'delivered', 'cancelled'].map(st => (
                    <button
                      key={st}
                      onClick={() => setOrderStatusFilter(st)}
                      className={`px-3 py-1 rounded-lg font-bold capitalize transition-colors ${
                        orderStatusFilter === st ? 'bg-primary text-white' : 'text-on-surface-variant hover:text-white'
                      }`}
                    >
                      {st === 'all' ? 'All' : st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <p className="text-xs text-on-surface-variant py-8 text-center">No orders match the selected filter.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse min-w-[950px]">
                    <thead>
                      <tr className="border-b border-border-subtle text-on-surface-variant uppercase tracking-wider text-[9px]">
                        <th className="pb-3 font-semibold">Order ID</th>
                        <th className="pb-3 font-semibold">Customer</th>
                        <th className="pb-3 font-semibold">Ordered Items</th>
                        <th className="pb-3 font-semibold">Destination Address</th>
                        <th className="pb-3 font-semibold">Amount</th>
                        <th className="pb-3 font-semibold">Delivery Stage</th>
                        <th className="pb-3 font-semibold">Advance Status</th>
                        <th className="pb-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((order) => (
                        <tr key={order._id} className="border-b border-border-subtle/50 hover:bg-white/5 transition-colors">
                          <td className="py-4 pr-2 font-mono font-semibold text-white">
                            #{order._id.substring(order._id.length - 8).toUpperCase()}
                          </td>
                          <td className="py-4 pr-2 text-on-surface-variant">
                            <p className="font-semibold text-white">{order.customerId?.name || 'Guest'}</p>
                            <p className="text-[10px]">{order.customerId?.email || 'N/A'}</p>
                          </td>
                          <td className="py-4 pr-2 text-on-surface-variant">
                            {order.items.map((item, idx) => (
                              <div key={idx} className="text-[11px] leading-tight">
                                {item.name} <strong className="text-white">x{item.quantity}</strong>
                              </div>
                            ))}
                          </td>
                          <td className="py-4 pr-2 text-[10px] text-on-surface-variant max-w-[200px] truncate-3-lines leading-snug">
                            {order.deliveryAddress ? (
                              <>
                                <p>{order.deliveryAddress.address}</p>
                                {order.deliveryAddress.landmark && <p className="text-[9px] italic">Lmk: {order.deliveryAddress.landmark}</p>}
                                <p>{order.deliveryAddress.city}, {order.deliveryAddress.state} - {order.deliveryAddress.pincode}</p>
                              </>
                            ) : (
                              'No Address Provided'
                            )}
                          </td>
                          <td className="py-4 pr-2 font-bold text-white">
                            ₹{order.totalAmount}
                          </td>
                          <td className="py-4 pr-2">
                            <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              order.status === 'delivered'
                                ? 'bg-accent-green/20 text-accent-green border border-accent-green/30'
                                : order.status === 'cooking'
                                ? 'bg-accent-yellow/20 text-accent-yellow border border-accent-yellow/30 animate-pulse'
                                : order.status === 'out_for_delivery'
                                ? 'bg-secondary/20 text-secondary border border-secondary/30 animate-pulse'
                                : order.status === 'cancelled'
                                ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                                : 'bg-primary/20 text-primary border border-primary/30 animate-pulse'
                            }`}>
                              {order.status === 'out_for_delivery' ? 'En Route' : order.status}
                            </span>
                          </td>
                          <td className="py-4 pr-2">
                            {order.status === 'placed' && (
                              <button
                                onClick={() => handleUpdateOrderStatus(order._id, 'cooking')}
                                className="px-2.5 py-1 bg-accent-yellow/20 hover:bg-accent-yellow/30 text-accent-yellow border border-accent-yellow/30 rounded-lg text-[10px] font-bold transition-all"
                              >
                                Mark Cooking 🍳
                              </button>
                            )}
                            {order.status === 'cooking' && (
                              <button
                                onClick={() => handleUpdateOrderStatus(order._id, 'out_for_delivery')}
                                className="px-2.5 py-1 bg-secondary/20 hover:bg-secondary/30 text-secondary border border-secondary/30 rounded-lg text-[10px] font-bold transition-all"
                              >
                                Dispatch Order 🛵
                              </button>
                            )}
                            {order.status === 'out_for_delivery' && (
                              <button
                                onClick={() => handleUpdateOrderStatus(order._id, 'delivered')}
                                className="px-2.5 py-1 bg-accent-green/20 hover:bg-accent-green/30 text-accent-green border border-accent-green/30 rounded-lg text-[10px] font-bold transition-all"
                              >
                                Mark Delivered ✅
                              </button>
                            )}
                            {(order.status === 'delivered' || order.status === 'cancelled') && (
                              <span className="text-[10px] text-on-surface-variant/40 italic">Completed</span>
                            )}
                          </td>
                          <td className="py-4 text-right">
                            {order.status !== 'delivered' && order.status !== 'cancelled' && (
                              <button
                                onClick={() => handleUpdateOrderStatus(order._id, 'cancelled')}
                                className="px-2 py-1 bg-red-950/40 text-red-400 border border-red-500/20 hover:bg-red-950/60 rounded transition-all text-[10px]"
                              >
                                Cancel
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* EDIT RESTAURANT MODAL */}
      {editingRestaurant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4">
          <div className="glass-card max-w-lg w-full p-6 rounded-2xl border border-border-subtle shadow-xl space-y-5">
            <div className="flex justify-between items-center border-b border-border-subtle pb-3">
              <h3 className="font-display text-base text-white font-bold">Edit Restaurant Details</h3>
              <button onClick={() => setEditingRestaurant(null)} className="text-on-surface-variant hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateRestaurant} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-on-surface-variant uppercase text-[9px]">Name</label>
                <input
                  type="text"
                  value={editingRestaurant.name}
                  onChange={(e) => setEditingRestaurant({ ...editingRestaurant, name: e.target.value })}
                  className="w-full bg-surface-container border border-border-subtle rounded-lg p-2 text-white"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-on-surface-variant uppercase text-[9px]">Cuisine</label>
                <input
                  type="text"
                  value={editingRestaurant.cuisine}
                  onChange={(e) => setEditingRestaurant({ ...editingRestaurant, cuisine: e.target.value })}
                  className="w-full bg-surface-container border border-border-subtle rounded-lg p-2 text-white"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-on-surface-variant uppercase text-[9px]">Address</label>
                <input
                  type="text"
                  value={editingRestaurant.address}
                  onChange={(e) => setEditingRestaurant({ ...editingRestaurant, address: e.target.value })}
                  className="w-full bg-surface-container border border-border-subtle rounded-lg p-2 text-white"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-on-surface-variant uppercase text-[9px]">Banner Image URL</label>
                <input
                  type="text"
                  value={editingRestaurant.image || ''}
                  onChange={(e) => setEditingRestaurant({ ...editingRestaurant, image: e.target.value })}
                  className="w-full bg-surface-container border border-border-subtle rounded-lg p-2 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="font-bold text-on-surface-variant uppercase text-[9px]">Description</label>
                <textarea
                  value={editingRestaurant.description}
                  onChange={(e) => setEditingRestaurant({ ...editingRestaurant, description: e.target.value })}
                  className="w-full bg-surface-container border border-border-subtle rounded-lg p-2 text-white resize-none"
                  rows="3"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-primary text-white font-bold rounded-lg text-xs"
              >
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MENU ITEM MODAL */}
      {editingMenuItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4">
          <div className="glass-card max-w-lg w-full p-6 rounded-2xl border border-border-subtle shadow-xl space-y-5">
            <div className="flex justify-between items-center border-b border-border-subtle pb-3">
              <h3 className="font-display text-base text-white font-bold">Edit Menu Dish</h3>
              <button onClick={() => setEditingMenuItem(null)} className="text-on-surface-variant hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateMenuItem} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-on-surface-variant uppercase text-[9px]">Dish Name</label>
                <input
                  type="text"
                  value={editingMenuItem.name}
                  onChange={(e) => setEditingMenuItem({ ...editingMenuItem, name: e.target.value })}
                  className="w-full bg-surface-container border border-border-subtle rounded-lg p-2 text-white"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-on-surface-variant uppercase text-[9px]">Price (₹)</label>
                  <input
                    type="number"
                    value={editingMenuItem.price}
                    onChange={(e) => setEditingMenuItem({ ...editingMenuItem, price: e.target.value })}
                    className="w-full bg-surface-container border border-border-subtle rounded-lg p-2 text-white"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-on-surface-variant uppercase text-[9px]">Category</label>
                  <select
                    value={editingMenuItem.category}
                    onChange={(e) => setEditingMenuItem({ ...editingMenuItem, category: e.target.value })}
                    className="w-full bg-surface-container border border-border-subtle rounded-lg p-2 text-white"
                  >
                    <option value="Starters">Starters</option>
                    <option value="Main Course">Main Course</option>
                    <option value="Power Bowls">Power Bowls</option>
                    <option value="Desserts">Desserts</option>
                    <option value="Refreshments">Refreshments</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editingMenuItem.isVegetarian}
                  onChange={(e) => setEditingMenuItem({ ...editingMenuItem, isVegetarian: e.target.checked })}
                  id="editVegCheck"
                  className="w-4 h-4 rounded border-border-subtle bg-surface-container text-primary"
                />
                <label htmlFor="editVegCheck" className="text-xs text-on-surface-variant cursor-pointer">Vegetarian Dish</label>
              </div>
              <div className="space-y-1">
                <label className="font-bold text-on-surface-variant uppercase text-[9px]">Image URL</label>
                <input
                  type="text"
                  value={editingMenuItem.image || ''}
                  onChange={(e) => setEditingMenuItem({ ...editingMenuItem, image: e.target.value })}
                  className="w-full bg-surface-container border border-border-subtle rounded-lg p-2 text-white"
                />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="font-bold text-on-surface-variant uppercase text-[9px]">Description</label>
                  <button
                    type="button"
                    onClick={() => handleAiGenerateDescription(true)}
                    className="text-[10px] font-bold text-primary hover:underline flex items-center gap-1"
                  >
                    <Sparkles className="h-3 w-3 fill-current" /> AI Regenerate
                  </button>
                </div>
                <textarea
                  value={editingMenuItem.description}
                  onChange={(e) => setEditingMenuItem({ ...editingMenuItem, description: e.target.value })}
                  className="w-full bg-surface-container border border-border-subtle rounded-lg p-2 text-white resize-none"
                  rows="3"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-primary text-white font-bold rounded-lg text-xs"
              >
                Update Dish
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPortalPage;
