import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import { 
  Sparkles, Star, MapPin, ShoppingBag, Plus, Minus, ArrowLeft, 
  Trash2, CreditCard, ChevronRight, FileText, CheckCircle2, ShieldCheck, RefreshCw
} from 'lucide-react';
import api from '../services/api';

const CartCheckoutPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cartItems, restaurantId, addToCart, removeFromCart, clearCart, cartTotal } = useCart();
  const { showToast } = useNotification();

  // Location/Address States
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  
  const [paymentMethod, setPaymentMethod] = useState('card'); // card, cash
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [fetchingLocation, setFetchingLocation] = useState(false);

  const deliveryFee = cartItems.length > 0 ? 40 : 0;
  const tax = Number((cartTotal * 0.05).toFixed(2)); // 5% GST
  const finalTotal = Number((cartTotal + deliveryFee + tax).toFixed(2));

  // Geolocation Autofill Logic
  const handleAutofillLocation = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser.', 'error');
      return;
    }

    setFetchingLocation(true);
    showToast('Requesting browser coordinates...', 'info');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Attempt reverse geocoding via OpenStreetMap free API
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          if (res.ok) {
            const data = await res.json();
            const addr = data.address || {};
            setAddress(data.display_name || `${latitude}, ${longitude}`);
            setCity(addr.city || addr.town || addr.village || addr.suburb || '');
            setState(addr.state || '');
            setPincode(addr.postcode || '');
            showToast('Coordinates resolved and address autofilled!', 'success');
          } else {
            // Fallback simulated address
            setAddress('452 Innovation Drive, Tech District');
            setCity('Neo Tokyo');
            setState('Kanto');
            setPincode('100003');
            showToast('Reverse geocoding failed. Loaded mock location.', 'info');
          }
        } catch (err) {
          console.error(err);
          // Fallback simulated address
          setAddress('452 Innovation Drive, Tech District');
          setCity('Neo Tokyo');
          setState('Kanto');
          setPincode('100003');
          showToast('Reverse geocoding failed. Loaded mock location.', 'info');
        } finally {
          setFetchingLocation(false);
        }
      },
      (error) => {
        console.error(error);
        showToast('Location permission denied or timed out.', 'error');
        setFetchingLocation(false);
      },
      { timeout: 8000 }
    );
  };

  const isAddressValid = address.trim() !== '' && city.trim() !== '' && state.trim() !== '' && pincode.trim() !== '';

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    if (!isAddressValid) {
      showToast('Please provide all required delivery location details.', 'warning');
      return;
    }

    setSubmittingOrder(true);
    try {
      // Map cart items to backend Order schema structure
      const itemsPayload = cartItems.map(item => ({
        menuItemId: item._id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      }));

      const res = await api.post('/api/orders', {
        restaurantId,
        items: itemsPayload,
        totalAmount: finalTotal,
        deliveryAddress: {
          address,
          landmark,
          city,
          state,
          pincode
        }
      });

      if (res.data?.success) {
        showToast('Feast ordered successfully! AI tracking initiated.', 'success');
        clearCart();
        navigate('/orders'); // immediately redirect to tracking simulation page
      }
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Checkout failed, please try again.';
      showToast(errMsg, 'error');
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <div className="bg-background text-on-background min-h-screen font-sans overflow-x-hidden">
      {/* Header */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-6 py-4 bg-background/80 backdrop-blur-xl border-b border-border-subtle">
        <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-on-surface-variant hover:text-white transition-colors">
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Discovery</span>
        </button>
        <span className="font-display text-sm font-bold text-white">Food Genie Checkout</span>
        <div className="w-8"></div> {/* Spacer */}
      </header>

      <main className="pt-24 pb-20 px-6 max-w-7xl mx-auto space-y-8">
        {/* Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl text-white">Cart & Checkout</h1>
            <p className="text-sm text-on-surface-variant mt-1">Review your curated selection and finalize delivery details.</p>
          </div>
          <div className="glass-card border border-border-subtle px-4 py-2 rounded-full flex items-center gap-3">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-green opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-green"></span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary font-sans">AI Genie Optimized Delivery</span>
          </div>
        </div>

        {cartItems.length === 0 ? (
          <div className="glass-card max-w-md mx-auto p-12 text-center space-y-6">
            <ShoppingBag className="h-16 w-16 text-on-surface-variant mx-auto animate-bounce" />
            <h2 className="font-display text-xl text-white">Your cart is empty</h2>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Explore trending restaurants and add items to your cart.
            </p>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-6 py-3 rounded-full bg-primary text-background font-bold text-xs shadow-md active:scale-95 transition-transform"
            >
              Browse Restaurants
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Cart Items & Details */}
            <div className="lg:col-span-8 space-y-8">
              
              {/* Cart Items List */}
              <section className="space-y-4">
                <h2 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Cart Items ({cartItems.length})</h2>
                
                {cartItems.map((item) => (
                  <div key={item._id} className="glass-card border border-border-subtle rounded-xl p-5 flex gap-5 hover:border-white/20 transition-all duration-300">
                    <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0">
                      <img className="w-full h-full object-cover" alt={item.name} src={item.image} />
                    </div>
                    <div className="flex-grow flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-display text-sm text-white">{item.name}</h3>
                          <p className="text-[10px] text-on-surface-variant uppercase mt-0.5">{item.category}</p>
                        </div>
                        <span className="text-sm font-bold text-primary">₹{item.price * item.quantity}</span>
                      </div>
                      
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-border-subtle/50">
                        <div className="flex items-center gap-2 bg-surface-container rounded-lg p-1 border border-border-subtle">
                          <button 
                            onClick={() => removeFromCart(item._id)} 
                            className="w-7 h-7 flex items-center justify-center text-on-surface-variant hover:text-on-surface"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold text-white">{item.quantity}</span>
                          <button 
                            onClick={() => addToCart(item, restaurantId)} 
                            className="w-7 h-7 flex items-center justify-center text-on-surface-variant hover:text-on-surface"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        
                        <button 
                          onClick={() => {
                            // Quick zeroing removes item completely
                            for(let i=0; i<item.quantity; i++) {
                              removeFromCart(item._id);
                            }
                          }}
                          className="text-red-400 hover:text-red-300 text-xs flex items-center gap-1.5 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </section>

              {/* Delivery Details */}
              <section className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Delivery Address</h2>
                  <button
                    type="button"
                    onClick={handleAutofillLocation}
                    disabled={fetchingLocation}
                    className="text-[10px] font-bold text-primary hover:underline flex items-center gap-1 bg-surface-container px-3 py-1.5 rounded-lg border border-border-subtle"
                  >
                    {fetchingLocation ? (
                      <RefreshCw className="h-3 w-3 animate-spin text-primary" />
                    ) : (
                      <MapPin className="h-3 w-3 text-secondary fill-current" />
                    )}
                    Use Current Location
                  </button>
                </div>
                
                <div className="glass-card p-6 rounded-xl border border-border-subtle space-y-4">
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-on-surface-variant uppercase">Street Address *</label>
                      <input
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full bg-surface-container border border-border-subtle rounded-lg p-2.5 text-xs text-on-surface focus:outline-none focus:border-primary"
                        placeholder="Flat no., Building name, Street details"
                        type="text"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-on-surface-variant uppercase">Landmark (Optional)</label>
                        <input
                          value={landmark}
                          onChange={(e) => setLandmark(e.target.value)}
                          className="w-full bg-surface-container border border-border-subtle rounded-lg p-2.5 text-xs text-on-surface focus:outline-none focus:border-primary"
                          placeholder="e.g. Near Tech Park"
                          type="text"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-on-surface-variant uppercase">City *</label>
                        <input
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full bg-surface-container border border-border-subtle rounded-lg p-2.5 text-xs text-on-surface focus:outline-none focus:border-primary"
                          placeholder="e.g. Neo Tokyo"
                          type="text"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-on-surface-variant uppercase">State *</label>
                        <input
                          value={state}
                          onChange={(e) => setState(e.target.value)}
                          className="w-full bg-surface-container border border-border-subtle rounded-lg p-2.5 text-xs text-on-surface focus:outline-none focus:border-primary"
                          placeholder="e.g. Kanto"
                          type="text"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-on-surface-variant uppercase">Pincode *</label>
                        <input
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value)}
                          className="w-full bg-surface-container border border-border-subtle rounded-lg p-2.5 text-xs text-on-surface focus:outline-none focus:border-primary"
                          placeholder="e.g. 100003"
                          type="text"
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* Right Column: Order Summary */}
            <div className="lg:col-span-4 sticky top-24">
              <section className="glass-card p-6 rounded-2xl border border-border-subtle space-y-6">
                <h2 className="font-display text-base text-white border-b border-border-subtle pb-3">Bill Details</h2>
                
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between text-on-surface-variant">
                    <span>Items Subtotal</span>
                    <span>₹{cartTotal}</span>
                  </div>
                  <div className="flex justify-between text-on-surface-variant">
                    <span>Delivery Partner Fee</span>
                    <span>₹{deliveryFee}</span>
                  </div>
                  <div className="flex justify-between text-on-surface-variant">
                    <span>Taxes & charges (5% GST)</span>
                    <span>₹{tax}</span>
                  </div>
                  <div className="border-t border-border-subtle pt-3 flex justify-between font-bold text-white text-sm">
                    <span>To Pay</span>
                    <span className="text-primary">₹{finalTotal}</span>
                  </div>
                </div>

                {/* Payment Method Selector */}
                <div className="space-y-3">
                  <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Payment Option</p>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setPaymentMethod('card')}
                      className={`py-2 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                        paymentMethod === 'card'
                          ? 'bg-primary/20 border-primary text-primary'
                          : 'bg-surface-container border-border-subtle text-on-surface-variant hover:bg-surface-container-high'
                      }`}
                    >
                      <CreditCard className="h-4 w-4" /> Card
                    </button>
                    <button
                      onClick={() => setPaymentMethod('cash')}
                      className={`py-2 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                        paymentMethod === 'cash'
                          ? 'bg-secondary/20 border-secondary text-secondary'
                          : 'bg-surface-container border-border-subtle text-on-surface-variant hover:bg-surface-container-high'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" /> Pay on Delivery
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={submittingOrder || !isAddressValid}
                  className="w-full bg-gradient-to-r from-[#8B5CF6] to-[#F97316] text-white font-semibold py-4 rounded-xl text-xs shadow-lg active:scale-[0.98] transition-transform flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100"
                >
                  {submittingOrder ? (
                    <RefreshCw className="h-4.5 w-4.5 animate-spin" />
                  ) : (
                    <>
                      Place Order (₹{finalTotal})
                    </>
                  )}
                </button>

                {!isAddressValid && (
                  <p className="text-[10px] text-center text-red-400 font-semibold mt-2">
                    * Enter a valid address to enable checkout
                  </p>
                )}

                <div className="flex items-center gap-2 justify-center text-[10px] text-on-surface-variant uppercase tracking-widest border-t border-border-subtle/50 pt-4">
                  <ShieldCheck className="h-4.5 w-4.5 text-accent-green" />
                  Secure SSL Checkout
                </div>
              </section>
            </div>

          </div>
        )}
      </main>
    </div>
  );
};

export default CartCheckoutPage;
