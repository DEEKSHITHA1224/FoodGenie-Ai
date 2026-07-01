import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { 
  Sparkles, ListOrdered, ArrowLeft, RefreshCw, Calendar, 
  MapPin, ShoppingCart, Check, ShieldCheck, AlertCircle, ShoppingBag,
  Clock, ThumbsUp, ThumbsDown, Star, MessageSquare
} from 'lucide-react';
import api from '../services/api';

const MyOrdersPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useNotification();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Time Tick for Countdown updates
  const [timeTick, setTimeTick] = useState(Date.now());

  // Review Modal States
  const [reviewOrder, setReviewOrder] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRecommend, setReviewRecommend] = useState(true);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewedOrderIds, setReviewedOrderIds] = useState([]);

  useEffect(() => {
    fetchOrders();
  }, []);

  // Update tick every second to make countdown fluid
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeTick(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-sync status with database by refetching periodically
  useEffect(() => {
    const syncInterval = setInterval(() => {
      fetchOrders(false); // fetch silently without loader
    }, 10000);
    return () => clearInterval(syncInterval);
  }, []);

  // Auto-trigger Review Modal when an order transitions to Delivered
  useEffect(() => {
    if (orders.length > 0 && !reviewOrder) {
      const unreviewedDeliveredOrder = orders.find(o => {
        const elapsed = Date.now() - new Date(o.createdAt).getTime();
        const isDelivered = elapsed >= 240000 || o.status === 'delivered';
        return isDelivered && o.status !== 'cancelled' && !o.reviewId && !reviewedOrderIds.includes(o._id);
      });
      
      if (unreviewedDeliveredOrder) {
        setReviewOrder(unreviewedDeliveredOrder);
        setReviewRating(5);
        setReviewTitle('');
        setReviewComment('');
        setReviewRecommend(true);
      }
    }
  }, [orders, timeTick, reviewOrder, reviewedOrderIds]);

  const fetchOrders = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const res = await api.get('/api/orders/customer');
      if (res.data?.success) {
        setOrders(res.data.data);
      }
    } catch (err) {
      console.error(err);
      if (showLoader) showToast('Failed to load orders history', 'error');
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  // Helper to compute progress statistics
  const getOrderProgress = (order) => {
    const elapsed = Date.now() - new Date(order.createdAt).getTime();
    
    // Stages:
    // 0 - 60s (1 min): preparing
    // 60s - 180s (2 mins): cooking
    // 180s - 240s (1 min): out_for_delivery
    // 240s+: delivered
    let step = 1;
    let progressPercent = 15;
    let label = 'Preparing Feast';
    let remainingMs = Math.max(0, 240000 - elapsed);
    
    if (elapsed >= 240000 || order.status === 'delivered') {
      step = 4;
      progressPercent = 100;
      label = 'Delivered';
      remainingMs = 0;
    } else if (elapsed >= 180000 || order.status === 'out_for_delivery') {
      step = 3;
      progressPercent = 80;
      label = 'Out for Delivery';
    } else if (elapsed >= 60000 || order.status === 'cooking') {
      step = 2;
      progressPercent = 50;
      label = 'Cooking in Progress';
    }

    const mins = Math.floor(remainingMs / 60000);
    const secs = Math.floor((remainingMs % 60000) / 1000);
    const countdownStr = remainingMs > 0 ? `${mins}m ${secs}s` : 'Arrived!';
    
    return { step, progressPercent, label, countdownStr, isArrived: remainingMs === 0 };
  };

  const activeOrders = orders.filter(o => 
    o.status === 'preparing' || o.status === 'cooking' || o.status === 'out_for_delivery'
  );
  
  const pastOrders = orders.filter(o => 
    o.status === 'delivered' || o.status === 'cancelled'
  );

  const handleCloseReview = () => {
    if (reviewOrder) {
      setReviewedOrderIds(prev => [...prev, reviewOrder._id]);
      setReviewOrder(null);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewOrder) return;
    if (!reviewComment.trim()) {
      showToast('Please add a description comment.', 'warning');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await api.post('/api/reviews', {
        restaurantId: reviewOrder.restaurantId?._id || reviewOrder.restaurantId,
        orderId: reviewOrder._id,
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
        wouldRecommend: reviewRecommend
      });

      if (res.data?.success) {
        showToast('Thank you! Your feedback helps us optimize the Genie.', 'success');
        setReviewedOrderIds(prev => [...prev, reviewOrder._id]);
        setReviewOrder(null);
        fetchOrders(false);
      }
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to submit review.', 'error');
    } finally {
      setSubmittingReview(false);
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
        <span className="font-display text-sm font-bold text-white">Order Tracking</span>
        <div className="w-8"></div>
      </header>

      <main className="pt-24 pb-20 px-6 max-w-7xl mx-auto space-y-8">
        
        {/* Active Order Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold text-primary tracking-widest uppercase mb-2 block font-sans">Current Journey</span>
            <h1 className="font-display text-3xl text-white">Track Your Feast</h1>
          </div>
          <button 
            onClick={() => fetchOrders(true)}
            className="px-4 py-2 bg-surface-container border border-border-subtle hover:bg-surface-container-high text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5"
          >
            <RefreshCw className="h-4 w-4" /> Refresh Status
          </button>
        </header>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Left Column: Active Tracking */}
            <div className="lg:col-span-2 space-y-8">
              
              <section className="space-y-4">
                <h2 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Active Orders ({activeOrders.length})</h2>
                
                {activeOrders.length === 0 ? (
                  <div className="glass-card p-10 rounded-2xl text-center space-y-3">
                    <ShoppingBag className="h-10 w-10 text-on-surface-variant mx-auto" />
                    <p className="text-xs text-on-surface-variant">No active orders running right now.</p>
                  </div>
                ) : (
                  activeOrders.map((order) => {
                    const tracking = getOrderProgress(order);
                    return (
                      <div key={order._id} className="glass-card p-6 rounded-2xl border border-border-subtle space-y-6">
                        
                        {/* Order info */}
                        <div className="flex justify-between items-start pb-4 border-b border-border-subtle/50">
                          <div>
                            <h3 className="font-display text-base text-white">{order.restaurantId?.name || 'Restaurant'}</h3>
                            <p className="text-[10px] text-on-surface-variant mt-1">Order #{order._id.substring(order._id.length - 8).toUpperCase()}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-bold text-primary block">₹{order.totalAmount}</span>
                            <span className="text-[10px] text-on-surface-variant block mt-1">Simulated delivery</span>
                          </div>
                        </div>

                        {/* Estimated Arrival Countdown */}
                        <div className="flex items-center justify-between bg-surface-container/40 p-4 rounded-xl border border-border-subtle/50">
                          <div className="flex items-center gap-2">
                            <Clock className="text-primary h-4.5 w-4.5" />
                            <span className="text-xs text-on-surface font-semibold">Estimated Arrival:</span>
                          </div>
                          <span className={`text-sm font-bold font-sans ${tracking.isArrived ? 'text-accent-green' : 'text-secondary animate-pulse'}`}>
                            {tracking.countdownStr}
                          </span>
                        </div>

                        {/* Progress Timeline */}
                        <div className="relative py-6 px-2">
                          {/* Background Line */}
                          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-surface-container-highest -translate-y-1/2 rounded-full"></div>
                          {/* Active Progress Line */}
                          <div 
                            className="absolute top-1/2 left-0 h-0.5 bg-gradient-to-r from-primary to-secondary -translate-y-1/2 rounded-full transition-all duration-500"
                            style={{ width: `${tracking.progressPercent}%` }}
                          />

                          <div className="relative flex justify-between z-10">
                            {/* Step 1: Preparing */}
                            <div className="flex flex-col items-center">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 border-background text-[10px] font-bold ${
                                tracking.step >= 1 ? 'bg-primary text-background' : 'bg-surface-container-highest text-on-surface-variant'
                              }`}>
                                {tracking.step >= 1 ? <Check className="h-3 w-3" /> : '1'}
                              </div>
                              <span className="text-[10px] font-semibold mt-2 text-white">Preparing</span>
                            </div>

                            {/* Step 2: Cooking */}
                            <div className="flex flex-col items-center">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 border-background text-[10px] font-bold ${
                                tracking.step >= 2 ? 'bg-primary text-background' : 'bg-surface-container-highest text-on-surface-variant'
                              }`}>
                                {tracking.step >= 2 ? <Check className="h-3 w-3" /> : '2'}
                              </div>
                              <span className="text-[10px] font-semibold mt-2 text-white">Cooking</span>
                            </div>

                            {/* Step 3: Out for Delivery */}
                            <div className="flex flex-col items-center">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 border-background text-[10px] font-bold ${
                                tracking.step >= 3 ? 'bg-primary text-background' : 'bg-surface-container-highest text-on-surface-variant'
                              }`}>
                                {tracking.step >= 3 ? <Check className="h-3 w-3" /> : '3'}
                              </div>
                              <span className="text-[10px] font-semibold mt-2 text-white">En Route</span>
                            </div>

                            {/* Step 4: Delivered */}
                            <div className="flex flex-col items-center">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 border-background text-[10px] font-bold ${
                                tracking.step >= 4 ? 'bg-primary text-background' : 'bg-surface-container-highest text-on-surface-variant'
                              }`}>
                                {tracking.step >= 4 ? <Check className="h-3 w-3" /> : '4'}
                              </div>
                              <span className="text-[10px] font-semibold mt-2 text-white">Delivered</span>
                            </div>
                          </div>

                        </div>

                        {/* Items detail list */}
                        <div className="bg-surface-container-high/40 p-4 rounded-xl space-y-2">
                          <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Order Items:</p>
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-xs text-on-surface-variant">
                              <span>{item.name} <strong className="text-white">x {item.quantity}</strong></span>
                              <span className="text-white">₹{item.price * item.quantity}</span>
                            </div>
                          ))}
                        </div>

                        {/* Complete Delivery Address */}
                        {order.deliveryAddress && (
                          <div className="text-[11px] text-on-surface-variant space-y-1.5 pt-2 border-t border-border-subtle/50">
                            <span className="font-bold text-white uppercase tracking-wider text-[9px] block">Delivery Location:</span>
                            <p className="flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                              {order.deliveryAddress.address}
                              {order.deliveryAddress.landmark && ` (Landmark: ${order.deliveryAddress.landmark})`}
                              {`, ${order.deliveryAddress.city}, ${order.deliveryAddress.state} - ${order.deliveryAddress.pincode}`}
                            </p>
                          </div>
                        )}

                      </div>
                    );
                  })
                )}
              </section>
            </div>

            {/* Right Column: Past History */}
            <div className="lg:col-span-1 space-y-6">
              <section className="space-y-4">
                <h2 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Order History</h2>
                
                {pastOrders.length === 0 ? (
                  <p className="text-xs text-on-surface-variant">No past orders registered.</p>
                ) : (
                  <div className="space-y-4">
                    {pastOrders.map((order) => (
                      <div key={order._id} className="glass-card p-5 rounded-xl border border-border-subtle space-y-3">
                        <div className="flex justify-between items-center border-b border-border-subtle/50 pb-2">
                          <div>
                            <h4 className="text-xs font-bold text-white truncate max-w-[120px]">{order.restaurantId?.name || 'Restaurant'}</h4>
                            <p className="text-[9px] text-on-surface-variant mt-0.5">{new Date(order.createdAt).toLocaleDateString()}</p>
                          </div>
                          <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            order.status === 'delivered' 
                              ? 'bg-accent-green/20 text-accent-green border border-accent-green/30' 
                              : 'bg-red-500/20 text-red-400 border border-red-500/30'
                          }`}>
                            {order.status}
                          </span>
                        </div>

                        <div className="text-[10px] space-y-1 text-on-surface-variant">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between">
                              <span>{item.name} x{item.quantity}</span>
                            </div>
                          ))}
                        </div>

                        <div className="flex justify-between items-center pt-2 border-t border-border-subtle/50 text-xs font-bold">
                          <span className="text-on-surface-variant text-[10px]">Total Paid:</span>
                          <span className="text-primary">₹{order.totalAmount}</span>
                        </div>

                        {/* Display Review status details on historical orders */}
                        {order.reviewId ? (
                          <div className="bg-surface-container-high/40 p-2.5 rounded-lg text-[10px] text-on-surface-variant mt-2 border border-border-subtle space-y-1">
                            <span className="font-bold text-white flex items-center gap-1">
                              <Star className="h-3 w-3 text-secondary fill-current" /> Reviewed: {order.reviewId.rating}/5
                            </span>
                            {order.reviewId.title && <p className="italic text-white">"{order.reviewId.title}"</p>}
                            <p>"{order.reviewId.comment}"</p>
                          </div>
                        ) : order.status === 'delivered' && (
                          <button
                            onClick={() => {
                              setReviewOrder(order);
                              setReviewRating(5);
                              setReviewTitle('');
                              setReviewComment('');
                              setReviewRecommend(true);
                            }}
                            className="w-full mt-2 py-1.5 bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary font-bold rounded text-[10px] transition-colors"
                          >
                            Submit Feedback
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

          </div>
        )}
      </main>

      {/* Review Submission Modal Pop-up */}
      {reviewOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4">
          <div className="glass-card max-w-md w-full p-6 rounded-2xl border border-border-subtle shadow-xl space-y-5 animate-in fade-in zoom-in duration-300">
            <div className="flex justify-between items-start border-b border-border-subtle pb-3">
              <div>
                <h3 className="font-display text-base text-white">Rate Your Experience</h3>
                <p className="text-[10px] text-on-surface-variant mt-0.5">Order #{reviewOrder._id.substring(reviewOrder._id.length - 8).toUpperCase()} from {reviewOrder.restaurantId?.name}</p>
              </div>
              <button 
                onClick={handleCloseReview}
                className="text-on-surface-variant hover:text-white transition-colors text-xs font-bold"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs">
              
              {/* Rating selection (1-5 Stars) */}
              <div className="space-y-1.5 text-center">
                <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">Rating Score</label>
                <div className="flex items-center justify-center gap-2 mt-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 transition-transform active:scale-95"
                    >
                      <Star 
                        className={`h-7 w-7 transition-colors ${
                          star <= reviewRating 
                            ? 'text-secondary fill-current' 
                            : 'text-on-surface-variant/35'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Title input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Review Title (Optional)</label>
                <input
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  className="w-full bg-surface-container border border-border-subtle rounded-lg p-2.5 text-xs text-on-surface focus:outline-none focus:border-primary"
                  placeholder="e.g. Delicious Taste, Quick Sim!"
                  type="text"
                />
              </div>

              {/* Comment description */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Review Description *</label>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full bg-surface-container border border-border-subtle rounded-lg p-2.5 text-xs text-on-surface focus:outline-none focus:border-primary resize-none"
                  placeholder="Describe your dining experience and taste qualities..."
                  rows="3"
                  required
                />
              </div>

              {/* Would Recommend Selector */}
              <div className="flex items-center justify-between bg-surface-container/40 p-3 rounded-lg border border-border-subtle">
                <span className="font-semibold text-on-surface-variant text-[11px]">Would you recommend this restaurant?</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setReviewRecommend(true)}
                    className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold flex items-center gap-1 transition-all ${
                      reviewRecommend 
                        ? 'bg-accent-green/20 border-accent-green text-accent-green' 
                        : 'bg-surface-container border-border-subtle text-on-surface-variant hover:bg-surface-container-high'
                    }`}
                  >
                    <ThumbsUp className="h-3 w-3" /> Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewRecommend(false)}
                    className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold flex items-center gap-1 transition-all ${
                      !reviewRecommend 
                        ? 'bg-red-500/20 border-red-500 text-red-400' 
                        : 'bg-surface-container border-border-subtle text-on-surface-variant hover:bg-surface-container-high'
                    }`}
                  >
                    <ThumbsDown className="h-3 w-3" /> No
                  </button>
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-3 bg-gradient-to-r from-[#8B5CF6] to-[#F97316] text-white font-semibold rounded-xl text-xs active:scale-[0.98] transition-transform flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {submittingReview ? (
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <>Submit Review</>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default MyOrdersPage;
