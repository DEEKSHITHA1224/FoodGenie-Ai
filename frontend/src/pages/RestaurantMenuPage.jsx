import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import { 
  Sparkles, Star, MapPin, Heart, ShoppingBag, Plus, Minus, ArrowLeft, 
  Search, CheckCircle2, ChevronRight, MessageSquare, AlertCircle, RefreshCw
} from 'lucide-react';
import api from '../services/api';

const RestaurantMenuPage = () => {
  const { id: restaurantId } = useParams();
  const navigate = useNavigate();
  const { user, addFavorite, removeFavorite } = useAuth();
  const { addToCart, cartItems, removeFromCart } = useCart();
  const { showToast } = useNotification();

  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [menuSearchQuery, setMenuSearchQuery] = useState('');

  // AI Recommender states
  const [recommendationPrompt, setRecommendationPrompt] = useState('');
  const [aiRecommending, setAiRecommending] = useState(false);
  const [aiRecommendations, setAiRecommendations] = useState(null);

  // Review submission states
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    fetchRestaurantDetails();
    fetchMenuItems();
    fetchReviews();
  }, [restaurantId]);

  const fetchRestaurantDetails = async () => {
    try {
      const res = await api.get(`/api/restaurants/${restaurantId}`);
      if (res.data?.success) {
        setRestaurant(res.data.data);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to load restaurant details', 'error');
    }
  };

  const fetchMenuItems = async () => {
    try {
      const res = await api.get(`/api/menu/restaurant/${restaurantId}`);
      if (res.data?.success) {
        setMenuItems(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await api.get(`/api/reviews/restaurant/${restaurantId}`);
      if (res.data?.success) {
        setReviews(res.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFavoriteToggle = () => {
    const isFav = user?.favorites?.includes(restaurantId);
    if (isFav) {
      removeFavorite(restaurantId);
    } else {
      addFavorite(restaurantId);
    }
  };

  const handleAiRecommend = async (e) => {
    e.preventDefault();
    if (!recommendationPrompt.trim()) return;

    setAiRecommending(true);
    setAiRecommendations(null);
    try {
      const res = await api.post('/api/ai/recommend', {
        userPrompt: recommendationPrompt,
        restaurantId
      });
      if (res.data?.success) {
        setAiRecommendations(res.data.data);
      }
    } catch (err) {
      console.error(err);
      showToast('AI Recommendations request failed', 'error');
    } finally {
      setAiRecommending(false);
    }
  };

  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!commentInput.trim()) return;

    setSubmittingReview(true);
    try {
      const res = await api.post('/api/reviews', {
        restaurantId,
        rating: ratingInput,
        comment: commentInput
      });
      if (res.data?.success) {
        showToast('Review submitted successfully!');
        setCommentInput('');
        setRatingInput(5);
        fetchReviews();
        fetchRestaurantDetails(); // Update average rating
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to submit review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  // Filter items by category & search query
  const categories = ['All', ...new Set(menuItems.map(item => item.category))];
  
  const filteredMenuItems = menuItems.filter(item => {
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(menuSearchQuery.toLowerCase()) || 
                          (item.description && item.description.toLowerCase().includes(menuSearchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="bg-background text-on-background min-h-screen font-sans overflow-x-hidden">
      {/* Back Header */}
      <header className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-6 py-4 bg-background/80 backdrop-blur-xl border-b border-border-subtle">
        <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-on-surface-variant hover:text-white transition-colors">
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Discovery</span>
        </button>
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/cart')} className="p-2 hover:bg-white/5 rounded-full relative">
            <ShoppingBag className="text-on-background h-5 w-5" />
            {cartItems.length > 0 && (
              <span className="absolute top-0 right-0 bg-primary text-background font-bold text-[9px] h-4 w-4 rounded-full flex items-center justify-center">
                {cartItems.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Hero Banner Section */}
      <section className="relative h-[380px] w-full overflow-hidden mt-14">
        {restaurant && (
          <>
            <div 
              className="absolute inset-0 bg-cover bg-center" 
              style={{ backgroundImage: `url(${restaurant.image})` }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent"></div>
            </div>
            <div className="relative h-full flex flex-col justify-end pb-8 px-6 md:px-12 max-w-7xl mx-auto">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <div className="flex flex-wrap items-center gap-3 mb-2">
                    <span className="px-3 py-1 bg-primary/20 text-primary border border-primary/30 rounded-full font-bold text-[9px] uppercase tracking-wider flex items-center gap-1">
                      <Sparkles className="h-3 w-3 fill-current" /> AI RECOMMENDED
                    </span>
                    <div className="flex items-center gap-1 text-accent-yellow">
                      <Star className="h-4.5 w-4.5 fill-current" />
                      <span className="font-bold text-sm text-white">{restaurant.rating || 'New'}</span>
                      <span className="text-on-surface-variant text-xs font-normal">({reviews.length} reviews)</span>
                    </div>
                  </div>
                  <h1 className="font-display text-3xl md:text-5xl text-white mb-2">{restaurant.name}</h1>
                  <p className="text-on-surface-variant text-xs md:text-sm flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 shrink-0" /> {restaurant.address}
                  </p>
                  <p className="text-on-surface-variant text-xs md:text-sm mt-1">
                    Cuisine: {restaurant.cuisine}
                  </p>
                </div>
                
                <div className="flex gap-3">
                  <button 
                    onClick={handleFavoriteToggle}
                    className="flex items-center gap-2 px-5 py-2.5 border border-border-subtle bg-white/5 backdrop-blur-md rounded-xl hover:bg-white/10 transition-all font-semibold text-xs"
                  >
                    <Heart className={`h-4 w-4 ${user?.favorites?.includes(restaurantId) ? 'fill-red-500 text-red-500' : 'text-white'}`} />
                    {user?.favorites?.includes(restaurantId) ? 'Saved' : 'Save'}
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Categories & Menu Area */}
      <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col lg:flex-row gap-8">
        
        {/* Sidebar: Categories & AI Suggester */}
        <aside className="lg:w-64 shrink-0 space-y-6">
          <div className="bg-surface-container/50 border border-border-subtle p-5 rounded-2xl">
            <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-4">Categories</p>
            <nav className="flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
              {categories.map((cat, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveCategory(cat)}
                  className={`flex items-center justify-between rounded-lg px-4 py-2.5 text-xs font-semibold transition-all text-left whitespace-nowrap lg:w-full ${
                    activeCategory === cat
                      ? 'bg-primary/20 text-primary border-l-2 border-primary'
                      : 'text-on-surface-variant hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {cat}
                  <ChevronRight className="h-3 w-3 hidden lg:block" />
                </button>
              ))}
            </nav>
          </div>

          {/* AI Suggester module */}
          <div className="p-6 glass-card rounded-2xl border border-primary/20 shadow-md">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="text-primary h-5 w-5 fill-current" />
              <span className="font-display font-semibold text-sm text-white">Genie Recommends</span>
            </div>
            <p className="text-xs text-on-surface-variant leading-relaxed mb-4">
              Ask Genie to select from the menu based on your mood, diet (e.g. vegan, low-carb) or caloric goals.
            </p>
            
            <form onSubmit={handleAiRecommend} className="space-y-3">
              <textarea
                value={recommendationPrompt}
                onChange={(e) => setRecommendationPrompt(e.target.value)}
                className="w-full bg-surface-container-high border border-border-subtle rounded-lg p-2.5 text-xs text-on-surface focus:outline-none focus:border-primary resize-none placeholder:text-on-surface-variant/40"
                placeholder="E.g. 'I want something spicy and high protein'"
                rows="2"
                required
              />
              <button
                type="submit"
                disabled={aiRecommending}
                className="w-full py-2 bg-primary/10 border border-primary/30 text-primary rounded-lg font-semibold text-xs hover:bg-primary/20 transition-all flex items-center justify-center gap-1.5"
              >
                {aiRecommending ? (
                  <RefreshCw className="h-3 w-3 animate-spin" />
                ) : (
                  <Sparkles className="h-3 w-3 fill-current" />
                )}
                Get Suggestions
              </button>
            </form>

            {aiRecommendations && (
              <div className="mt-4 border-t border-border-subtle pt-4 space-y-3">
                <p className="text-[10px] font-bold text-primary uppercase">Suggested for you:</p>
                {aiRecommendations.length === 0 ? (
                  <p className="text-xs text-on-surface-variant">No items matched your requirements.</p>
                ) : (
                  aiRecommendations.map((rec, i) => (
                    <div key={i} className="bg-surface-container-high/50 p-2.5 rounded-lg border border-border-subtle flex flex-col gap-1">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-white">{rec.name}</span>
                        <button
                          onClick={() => addToCart(rec.itemDetails, restaurantId)}
                          className="p-1 bg-primary text-background rounded-full hover:bg-primary-fixed-dim"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="text-[10px] text-on-surface-variant leading-normal">{rec.reason}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </aside>

        {/* Menu Dishes Grid */}
        <section className="flex-1 space-y-8">
          <div className="flex items-center justify-between gap-4">
            <div className="relative flex-grow max-w-xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant h-4 w-4" />
              <input
                value={menuSearchQuery}
                onChange={(e) => setMenuSearchQuery(e.target.value)}
                className="w-full bg-surface-container border border-border-subtle rounded-xl pl-12 pr-4 py-2.5 focus:outline-none focus:border-primary transition-all text-xs text-on-surface"
                placeholder="Search dish name or description..."
                type="text"
              />
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2].map(i => (
                <div key={i} className="glass-card rounded-2xl overflow-hidden h-40 animate-pulse"></div>
              ))}
            </div>
          ) : filteredMenuItems.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-xs text-on-surface-variant">No menu items found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredMenuItems.map((item) => {
                const cartQty = cartItems.find(c => c._id === item._id)?.quantity || 0;
                return (
                  <div key={item._id} className="group flex flex-col justify-between bg-surface-card border border-border-subtle rounded-2xl overflow-hidden hover:border-white/20 transition-all duration-300">
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={item.name} src={item.image} />
                      <div className="absolute top-4 right-4 bg-background/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-white">
                        ₹{item.price}
                      </div>
                    </div>
                    
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex justify-between items-start">
                          <h3 className="font-display text-sm text-white">{item.name}</h3>
                          {item.isVegetarian && (
                            <span className="w-2.5 h-2.5 bg-accent-green rounded-full shadow-sm shadow-accent-green/50"></span>
                          )}
                        </div>
                        <p className="text-[10px] text-on-surface-variant uppercase mt-1">{item.category}</p>
                        <p className="text-xs text-on-surface-variant leading-relaxed mt-2 line-clamp-2">{item.description}</p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-border-subtle">
                        <span className="text-[10px] text-primary font-bold uppercase tracking-wider flex items-center gap-1">
                          <Sparkles className="h-3 w-3 fill-current" /> Tasty Pick
                        </span>
                        
                        {cartQty > 0 ? (
                          <div className="flex items-center gap-3 bg-primary/20 border border-primary/30 rounded-lg px-2.5 py-1">
                            <button onClick={() => removeFromCart(item._id)} className="text-primary hover:text-white">
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="text-xs font-bold text-primary">{cartQty}</span>
                            <button onClick={() => addToCart(item, restaurantId)} className="text-primary hover:text-white">
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button 
                            onClick={() => addToCart(item, restaurantId)}
                            className="px-4 py-2 bg-gradient-to-r from-[#8B5CF6] to-[#F97316] text-white rounded-lg font-semibold text-xs shadow-md active:scale-95 transition-transform"
                          >
                            Add to Cart
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Customer Reviews Section */}
          <div className="border-t border-border-subtle pt-10 mt-10 space-y-6">
            <h2 className="font-display text-xl text-white flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" />
              Customer Reviews ({reviews.length})
            </h2>

            {/* Write a Review */}
            <form onSubmit={handleAddReview} className="glass-card p-6 rounded-2xl border border-border-subtle space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Write a Review</h3>
              
              <div className="flex items-center gap-4">
                <span className="text-xs text-on-surface-variant">Rating:</span>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRatingInput(star)}
                      className="hover:scale-110 transition-transform"
                    >
                      <Star className={`h-5 w-5 ${star <= ratingInput ? 'fill-accent-yellow text-accent-yellow' : 'text-on-surface-variant'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                className="w-full bg-surface-container border border-border-subtle rounded-lg p-3 text-xs text-on-surface focus:outline-none focus:border-primary resize-none placeholder:text-on-surface-variant/40"
                placeholder="Share your dining experience with others..."
                rows="3"
                required
              />

              <button
                type="submit"
                disabled={submittingReview}
                className="px-5 py-2.5 bg-primary/10 border border-primary/30 text-primary rounded-lg font-semibold text-xs hover:bg-primary/20 transition-all flex items-center justify-center gap-2"
              >
                {submittingReview ? (
                  <RefreshCw className="h-4.5 w-4.5 animate-spin" />
                ) : (
                  'Submit Review'
                )}
              </button>
            </form>

            {/* Review List */}
            <div className="space-y-4">
              {reviews.length === 0 ? (
                <p className="text-xs text-on-surface-variant">No reviews written for this restaurant yet. Be the first!</p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev._id} className="p-5 bg-surface-container-high/40 border border-border-subtle rounded-xl space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-xs font-bold text-white">{rev.customerId?.name || 'Anonymous User'}</p>
                        <p className="text-[10px] text-on-surface-variant mt-0.5">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 bg-background/80 px-2 py-0.5 rounded border border-border-subtle">
                        <Star className="h-3 w-3 fill-accent-yellow text-accent-yellow" />
                        <span className="text-[10px] font-bold text-white">{rev.rating}</span>
                      </div>
                    </div>
                    <p className="text-xs text-on-surface-variant leading-relaxed">"{rev.comment}"</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};

export default RestaurantMenuPage;
