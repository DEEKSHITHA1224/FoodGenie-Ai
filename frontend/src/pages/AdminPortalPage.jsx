import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { 
  Sparkles, Plus, Trash2, Edit, RefreshCw, LogOut, LayoutDashboard, 
  UtensilsCrossed, BarChart3, Settings, ShieldAlert, ArrowRight, Check, Eye,
  Star
} from 'lucide-react';
import api from '../services/api';

const AdminPortalPage = () => {
  const { user, logout } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('menu'); // menu, orders, register
  const [selectedReview, setSelectedReview] = useState(null); // Review details modal state

  // Register restaurant form states
  const [restName, setRestName] = useState('');
  const [restCuisine, setRestCuisine] = useState('');
  const [restAddress, setRestAddress] = useState('');
  const [restDescription, setRestDescription] = useState('');
  const [restImage, setRestImage] = useState('');

  // Add menu item form states
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemCategory, setItemCategory] = useState('Main Course');
  const [itemVeg, setItemVeg] = useState(false);
  const [itemImage, setItemImage] = useState('');
  const [itemDescription, setItemDescription] = useState('');
  const [generatingDescription, setGeneratingDescription] = useState(false);
  const [submittingItem, setSubmittingItem] = useState(false);

  useEffect(() => {
    fetchOwnerRestaurant();
  }, []);

  // Live order refresh interval
  useEffect(() => {
    if (!restaurant) return;
    const interval = setInterval(() => {
      fetchOrders(restaurant._id);
    }, 10000);
    return () => clearInterval(interval);
  }, [restaurant]);

  const fetchOwnerRestaurant = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/restaurants/my');
      if (res.data?.success && res.data.data.length > 0) {
        const myRest = res.data.data[0];
        setRestaurant(myRest);
        fetchMenuItems(myRest._id);
        fetchOrders(myRest._id);
      } else {
        setActiveTab('register');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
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
        setRestaurant(res.data.data);
        fetchMenuItems(res.data.data._id);
        fetchOrders(res.data.data._id);
        setActiveTab('menu');
      }
    } catch (err) {
      console.error(err);
      showToast('Registration failed.', 'error');
    }
  };

  const handleAiGenerateDescription = async () => {
    if (!itemName) {
      showToast('Please type a dish name first to generate a description.', 'info');
      return;
    }
    setGeneratingDescription(true);
    try {
      const res = await api.post('/api/ai/description', {
        name: itemName,
        category: itemCategory,
        isVegetarian: itemVeg
      });
      if (res.data?.success) {
        setItemDescription(res.data.data.description);
        showToast('AI Description generated!', 'success');
      }
    } catch (err) {
      console.error(err);
      showToast('AI Generation failed. Standard fallback applied.', 'info');
      setItemDescription('Chef\'s special selection cooked with high-quality ingredients and signature spices.');
    } finally {
      setGeneratingDescription(false);
    }
  };

  const handleAddMenuItem = async (e) => {
    e.preventDefault();
    if (!restaurant) return;

    setSubmittingItem(true);
    try {
      const res = await api.post('/api/menu', {
        restaurantId: restaurant._id,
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
        fetchMenuItems(restaurant._id);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to add menu item', 'error');
    } finally {
      setSubmittingItem(false);
    }
  };

  const handleDeleteMenuItem = async (itemId) => {
    const confirm = window.confirm("Are you sure you want to delete this menu item?");
    if (!confirm) return;

    try {
      const res = await api.delete(`/api/menu/${itemId}`);
      if (res.data?.success) {
        showToast('Menu item deleted');
        fetchMenuItems(restaurant._id);
      }
    } catch (err) {
      console.error(err);
      showToast('Delete failed', 'error');
    }
  };

  const handleUpdateOrderStatus = async (orderId, nextStatus) => {
    try {
      const res = await api.put(`/api/orders/${orderId}/status`, { status: nextStatus });
      if (res.data?.success) {
        showToast(`Order status updated to ${nextStatus}`, 'success');
        fetchOrders(restaurant._id);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to update status', 'error');
    }
  };

  return (
    <div className="bg-[#0F172A] text-[#dae2fd] min-h-screen flex font-sans select-none">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border-subtle bg-surface-container flex flex-col p-6 shrink-0 z-10">
        <div className="mb-8">
          <h1 className="font-display text-lg font-black text-white">Food Genie Admin</h1>
          <p className="text-[10px] text-on-surface-variant tracking-wider uppercase mt-1">AI Control Center</p>
        </div>

        <nav className="flex-grow flex flex-col gap-2">
          {restaurant && (
            <>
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
                Orders Panel
              </button>

              <button 
                onClick={() => navigate('/ai-lab')}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left transition-all text-on-surface-variant hover:bg-white/5 hover:text-white"
              >
                <Sparkles className="h-5 w-5 text-secondary fill-current" />
                AI Lab Insights
              </button>
            </>
          )}
        </nav>

        <div className="border-t border-border-subtle pt-6 space-y-4">
          <button 
            onClick={logout}
            className="flex items-center gap-2 text-xs font-semibold text-red-400 hover:text-red-300 transition-colors w-full text-left"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Panel */}
      <div className="flex-1 flex flex-col overflow-y-auto max-h-screen">
        <header className="sticky top-0 bg-background/80 backdrop-blur-xl border-b border-border-subtle p-6 flex justify-between items-center z-10 shrink-0">
          <div>
            <h1 className="font-display text-xl text-white">
              {activeTab === 'register' ? 'Register Restaurant' : 'Dashboard Overview'}
            </h1>
            {restaurant && (
              <p className="text-xs text-on-surface-variant mt-0.5">Active Restaurant: <strong>{restaurant.name}</strong></p>
            )}
          </div>
        </header>

        <main className="p-6 md:p-12 flex-grow max-w-7xl w-full mx-auto">
          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : activeTab === 'register' ? (
            /* Register Restaurant Form */
            <div className="glass-card max-w-2xl mx-auto p-8 rounded-2xl border border-border-subtle space-y-6">
              <h2 className="font-display text-lg text-white">Register Your Restaurant</h2>
              <p className="text-xs text-on-surface-variant">Setup your kitchen before creating menu items and accepting orders.</p>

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
            /* Menu Management Panel */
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
                        onClick={handleAiGenerateDescription}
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
                <h3 className="font-display text-sm text-white uppercase tracking-wider">Current Menu ({menuItems.length} items)</h3>
                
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
                            <td className="py-4 text-right">
                              <button 
                                onClick={() => handleDeleteMenuItem(item._id)}
                                className="p-1.5 hover:bg-red-500/20 text-red-400 rounded transition-colors"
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
            /* Orders Panel - Live Order Management Table */
            <div className="glass-card p-6 rounded-2xl border border-border-subtle space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="font-display text-sm text-white uppercase tracking-wider">Live Orders ({orders.length})</h3>
                <span className="text-[10px] text-primary font-bold animate-pulse flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary inline-block"></span> Live Polling Active (10s)
                </span>
              </div>

              {orders.length === 0 ? (
                <p className="text-xs text-on-surface-variant py-8 text-center">No orders received yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse min-w-[900px]">
                    <thead>
                      <tr className="border-b border-border-subtle text-on-surface-variant uppercase tracking-wider text-[9px]">
                        <th className="pb-3 font-semibold">Order ID</th>
                        <th className="pb-3 font-semibold">Customer</th>
                        <th className="pb-3 font-semibold">Ordered Items</th>
                        <th className="pb-3 font-semibold">Destination Address</th>
                        <th className="pb-3 font-semibold">Amount</th>
                        <th className="pb-3 font-semibold">Delivery Stage</th>
                        <th className="pb-3 font-semibold">Review Status</th>
                        <th className="pb-3 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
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
                            {order.reviewId ? (
                              <button
                                onClick={() => setSelectedReview({
                                  ...order.reviewId,
                                  orderId: order._id,
                                  customerName: order.customerId?.name,
                                  customerEmail: order.customerId?.email
                                })}
                                className="flex items-center gap-1 text-[10px] font-bold text-secondary bg-secondary/10 hover:bg-secondary/20 border border-secondary/30 px-2 py-1 rounded-lg transition-colors"
                              >
                                <Star className="h-3 w-3 fill-current text-secondary" /> {order.reviewId.rating}/5 Details
                              </button>
                            ) : order.status === 'delivered' ? (
                              <span className="text-[10px] text-on-surface-variant/40 italic">Awaiting Feedback</span>
                            ) : (
                              <span className="text-[10px] text-on-surface-variant/40 italic">Pending Delivery</span>
                            )}
                          </td>
                          <td className="py-4 text-right">
                            {order.status !== 'delivered' && order.status !== 'cancelled' ? (
                              <button
                                onClick={() => handleUpdateOrderStatus(order._id, 'cancelled')}
                                className="px-2 py-1 bg-red-950/40 text-red-400 border border-red-500/20 hover:bg-red-950/60 rounded transition-all text-[10px]"
                              >
                                Cancel
                              </button>
                            ) : (
                              <span className="text-on-surface-variant/30 text-[10px]">-</span>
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

      {/* Review Details Panel Modal (Admin Portal Component) */}
      {selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4">
          <div className="glass-card max-w-md w-full p-6 rounded-2xl border border-border-subtle shadow-xl space-y-5 animate-in fade-in zoom-in duration-300">
            <div className="flex justify-between items-start border-b border-border-subtle pb-3">
              <div>
                <h3 className="font-display text-base text-white">Customer Review Details</h3>
                <p className="text-[10px] text-on-surface-variant mt-0.5">Order #{selectedReview.orderId.substring(selectedReview.orderId.length - 8).toUpperCase()}</p>
              </div>
              <button 
                onClick={() => setSelectedReview(null)}
                className="text-on-surface-variant hover:text-white transition-colors text-xs font-bold"
              >
                Close
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="flex justify-between items-center bg-surface-container/50 p-3 rounded-lg border border-border-subtle">
                <div>
                  <p className="font-bold text-white">{selectedReview.customerName || 'Guest'}</p>
                  <p className="text-[10px] text-on-surface-variant">{selectedReview.customerEmail || 'N/A'}</p>
                </div>
                <div className="flex items-center gap-1 bg-secondary/10 border border-secondary/30 text-secondary font-bold px-2 py-1 rounded-lg">
                  <Star className="h-3.5 w-3.5 fill-current" /> {selectedReview.rating} / 5
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Recommendation Status</p>
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                    selectedReview.wouldRecommend 
                      ? 'bg-accent-green/20 text-accent-green border border-accent-green/30' 
                      : 'bg-red-500/20 text-red-400 border border-red-500/30'
                  }`}>
                    {selectedReview.wouldRecommend ? '👍 Recommended' : '👎 Not Recommended'}
                  </span>
                </div>
              </div>

              {selectedReview.title && (
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Title</p>
                  <p className="text-white font-semibold">"{selectedReview.title}"</p>
                </div>
              )}

              <div className="space-y-1">
                <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Customer Comment</p>
                <p className="text-on-surface-variant bg-surface-container/30 p-3 rounded-lg border border-border-subtle leading-relaxed">
                  "{selectedReview.comment}"
                </p>
              </div>

              {selectedReview.createdAt && (
                <p className="text-[10px] text-on-surface-variant/60 text-right">
                  Submitted at: {new Date(selectedReview.createdAt).toLocaleString()}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPortalPage;
