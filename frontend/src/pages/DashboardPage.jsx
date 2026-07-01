import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { 
  Sparkles, Star, Search, ShoppingCart, LogOut, Clock, Compass, 
  MapPin, Heart, Plus, ListOrdered, User, AlertCircle, RefreshCw, Eye
} from 'lucide-react';
import api from '../services/api';

const DashboardPage = () => {
  const { user, logout, addFavorite, removeFavorite } = useAuth();
  const { cartItems, cartTotal } = useCart();
  const navigate = useNavigate();

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [aiSearching, setAiSearching] = useState(false);
  
  // AI Search results
  const [aiSearchResults, setAiSearchResults] = useState(null);
  const [aiParsedParams, setAiParsedParams] = useState(null);

  // Filter criteria
  const [vegFilter, setVegFilter] = useState(false);
  const [ratingFilter, setRatingFilter] = useState(false);

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/restaurants');
      if (res.data?.success) {
        setRestaurants(res.data.data);
      }
    } catch (err) {
      console.error('Failed fetching restaurants:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAiSearch = async (e) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    setAiSearching(true);
    try {
      const res = await api.post('/api/ai/search', { query: searchQuery });
      if (res.data?.success) {
        setAiSearchResults(res.data.data.items);
        setAiParsedParams(res.data.data.parsedParams);
      }
    } catch (err) {
      console.error('AI search failed:', err);
      alert('AI Search encountered a timeout or configuration error.');
    } finally {
      setAiSearching(false);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setAiSearchResults(null);
    setAiParsedParams(null);
  };

  const handleFavoriteToggle = (restaurantId, e) => {
    e.stopPropagation();
    const isFav = user?.favorites?.includes(restaurantId);
    if (isFav) {
      removeFavorite(restaurantId);
    } else {
      addFavorite(restaurantId);
    }
  };

  const filteredRestaurants = restaurants.filter(r => {
    if (ratingFilter && r.rating < 4.8) return false;
    return true;
  });

  return (
    <div className="bg-background text-on-background min-h-screen flex font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-border-subtle bg-bg-secondary hidden md:flex flex-col p-6 shrink-0">
        <div className="flex items-center gap-2 mb-8 cursor-pointer" onClick={() => navigate('/')}>
          <Sparkles className="text-primary h-6 w-6 fill-current" />
          <span className="font-display text-lg font-bold text-white">Food Genie</span>
        </div>

        <nav className="flex-1 flex flex-col gap-2">
          <button 
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/10 text-primary font-semibold text-sm text-left"
          >
            <Compass className="h-5 w-5" />
            Discover
          </button>
          
          <button 
            onClick={() => navigate('/assistant')}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-on-surface-variant hover:bg-white/5 hover:text-white font-medium text-sm text-left transition-all"
          >
            <Sparkles className="h-5 w-5 text-secondary fill-current" />
            AI Genie Assistant
          </button>

          <button 
            onClick={() => navigate('/orders')}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-on-surface-variant hover:bg-white/5 hover:text-white font-medium text-sm text-left transition-all"
          >
            <ListOrdered className="h-5 w-5" />
            My Orders
          </button>

          <button 
            onClick={() => navigate('/cart')}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-on-surface-variant hover:bg-white/5 hover:text-white font-medium text-sm text-left transition-all relative"
          >
            <ShoppingCart className="h-5 w-5" />
            Cart & Checkout
            {cartItems.length > 0 && (
              <span className="absolute right-4 bg-primary text-background font-bold text-xs h-5 w-5 rounded-full flex items-center justify-center">
                {cartItems.length}
              </span>
            )}
          </button>
        </nav>

        {/* User profile section in sidebar */}
        <div className="border-t border-border-subtle pt-6 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center font-bold text-primary">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-white truncate max-w-[130px]">{user?.name}</p>
              <p className="text-[10px] text-on-surface-variant capitalize">{user?.role}</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="flex items-center gap-2 text-xs font-semibold text-red-400 hover:text-red-300 transition-colors py-2 text-left"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-y-auto max-h-screen">
        {/* Mobile Header */}
        <header className="md:hidden flex justify-between items-center px-6 py-4 bg-background border-b border-border-subtle">
          <div className="flex items-center gap-2" onClick={() => navigate('/')}>
            <Sparkles className="text-primary h-5 w-5 fill-current" />
            <span className="font-display text-base font-bold text-white">Food Genie</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/assistant')} className="p-2 hover:bg-white/5 rounded-full">
              <Sparkles className="text-secondary h-5 w-5 fill-current" />
            </button>
            <button onClick={() => navigate('/cart')} className="p-2 hover:bg-white/5 rounded-full relative">
              <ShoppingCart className="text-on-background h-5 w-5" />
              {cartItems.length > 0 && (
                <span className="absolute top-0 right-0 bg-primary text-background font-bold text-[9px] h-4 w-4 rounded-full flex items-center justify-center">
                  {cartItems.length}
                </span>
              )}
            </button>
            <button onClick={logout} className="p-2 hover:bg-white/5 rounded-full text-red-400">
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-12 max-w-7xl w-full mx-auto space-y-8">
          {/* Craving Search Header */}
          <section className="text-center py-6">
            <h1 className="font-display text-3xl md:text-5xl mb-4 ai-gradient-text">What are you craving today?</h1>
            <p className="text-xs text-on-surface-variant mb-6">Describe in plain English to unleash the Food Genie AI search engine.</p>
            
            <form onSubmit={handleAiSearch} className="w-full max-w-3xl mx-auto relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
              <div className="relative flex items-center bg-surface-container border border-border-subtle rounded-xl p-2 shadow-xl">
                <Search className="ml-3 text-on-surface-variant h-5 w-5" />
                <input 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent border-none focus:outline-none focus:ring-0 text-sm md:text-base px-3 text-on-surface placeholder:text-on-surface-variant/50" 
                  placeholder="Try: 'spicy vegetarian burgers under 500 rupees' or 'healthy poke bowls'..." 
                  type="text"
                />
                <button 
                  type="submit"
                  disabled={aiSearching}
                  className="flex items-center gap-2 bg-gradient-to-r from-[#8B5CF6] to-[#F97316] text-white px-5 py-2.5 rounded-lg font-semibold text-xs shadow-md hover:brightness-110 active:scale-95 transition-all"
                >
                  {aiSearching ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4 fill-current" />
                  )}
                  AI Quick Search
                </button>
              </div>
            </form>
          </section>

          {/* Quick Filters */}
          <section className="flex flex-wrap items-center gap-3 border-b border-border-subtle pb-6">
            <button 
              onClick={() => setVegFilter(!vegFilter)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all border ${
                vegFilter 
                  ? 'bg-accent-green/20 border-accent-green text-accent-green' 
                  : 'bg-surface-container border-border-subtle text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              Veg-Only
            </button>
            <button 
              onClick={() => setRatingFilter(!ratingFilter)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all border ${
                ratingFilter 
                  ? 'bg-accent-yellow/20 border-accent-yellow text-accent-yellow' 
                  : 'bg-surface-container border-border-subtle text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              Top Rated (4.8+)
            </button>

            {(aiSearchResults || searchQuery) && (
              <button 
                onClick={handleClearSearch}
                className="px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold hover:bg-primary/20 transition-all"
              >
                Clear Search
              </button>
            )}
          </section>

          {/* AI Search Results Section */}
          {aiSearchResults && (
            <section className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="font-display text-xl text-white flex items-center gap-2">
                    <Sparkles className="text-primary h-5 w-5 fill-current" />
                    AI Search Results
                  </h2>
                  {aiParsedParams && (
                    <p className="text-xs text-on-surface-variant mt-1">
                      Matched items with: {aiParsedParams.isVegetarian ? 'Vegetarian' : ''} {aiParsedParams.searchQuery ? `"${aiParsedParams.searchQuery}"` : ''} {aiParsedParams.maxPrice ? `under ₹${aiParsedParams.maxPrice}` : ''}
                    </p>
                  )}
                </div>
                <button onClick={handleClearSearch} className="text-xs text-primary hover:underline">Go back to restaurants</button>
              </div>

              {aiSearchResults.length === 0 ? (
                <div className="glass-card p-12 rounded-2xl text-center space-y-4 max-w-md mx-auto">
                  <AlertCircle className="h-10 w-10 text-on-surface-variant mx-auto" />
                  <h3 className="font-display text-base text-white">No dishes matched your wish</h3>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    Try broadening your prompt (e.g. asking for fewer specific criteria or higher prices).
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {aiSearchResults.filter(item => !vegFilter || item.isVegetarian).map((item) => (
                    <div key={item._id} className="glass-card rounded-xl overflow-hidden flex flex-col justify-between group ai-border-glow transition-all duration-300">
                      <div className="h-44 relative overflow-hidden">
                        <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={item.name} src={item.image} />
                        <div className="absolute top-4 right-4 bg-background/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-white">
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
                          <p className="text-[10px] text-primary font-bold uppercase tracking-widest mt-1">
                            {item.restaurantId?.name || 'Restaurant'}
                          </p>
                          <p className="text-xs text-on-surface-variant leading-relaxed mt-2 line-clamp-2">{item.description}</p>
                        </div>
                        <button 
                          onClick={() => navigate(`/restaurant/${item.restaurantId?._id || item.restaurantId}`)}
                          className="w-full py-2.5 rounded-lg bg-surface-container-high border border-border-subtle hover:bg-surface-container-highest font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
                        >
                          <Eye className="h-4 w-4" />
                          View Full Menu
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Standard Restaurants Listing */}
          {!aiSearchResults && (
            <section className="space-y-6">
              <div>
                <h2 className="font-display text-2xl text-white">Trending Restaurants</h2>
                <p className="text-xs text-on-surface-variant mt-1">Browse menus, rates, and reviews</p>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="glass-card rounded-2xl overflow-hidden h-80 animate-pulse">
                      <div className="h-52 bg-surface-container-high"></div>
                      <div className="p-6 space-y-3">
                        <div className="h-4 bg-surface-container-high w-2/3 rounded"></div>
                        <div className="h-3 bg-surface-container-high w-1/2 rounded"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredRestaurants.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-sm text-on-surface-variant">No restaurants matched the current filters.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredRestaurants.map((rest) => (
                    <div 
                      key={rest._id}
                      onClick={() => navigate(`/restaurant/${rest._id}`)}
                      className="glass-card rounded-2xl overflow-hidden group ai-border-glow transition-all duration-300 cursor-pointer"
                    >
                      <div className="h-52 relative overflow-hidden">
                        <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={rest.name} src={rest.image} />
                        
                        <div className="absolute top-4 left-4 flex gap-1.5">
                          <button 
                            onClick={(e) => handleFavoriteToggle(rest._id, e)}
                            className="p-1.5 rounded-full bg-background/80 backdrop-blur-md border border-border-subtle hover:text-red-400 transition-colors"
                          >
                            <Heart className={`h-4 w-4 ${user?.favorites?.includes(rest._id) ? 'fill-red-500 text-red-500' : 'text-white'}`} />
                          </button>
                        </div>

                        <div className="absolute top-4 right-4 bg-background/80 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1 border border-border-subtle">
                          <Star className="text-accent-yellow h-3.5 w-3.5 fill-current" />
                          <span className="text-xs font-semibold text-white">{rest.rating || 'New'}</span>
                        </div>
                      </div>

                      <div className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="font-display text-lg text-white mb-1 group-hover:text-primary transition-colors">{rest.name}</h3>
                            <p className="text-on-surface-variant text-xs">{rest.cuisine}</p>
                          </div>
                          <div className="p-2 rounded-full glass-card border border-primary/20">
                            <Sparkles className="text-primary h-4 w-4 fill-current" />
                          </div>
                        </div>

                        <div className="flex items-center gap-1 text-[10px] text-on-surface-variant mb-4">
                          <MapPin className="h-3 w-3" />
                          <span className="truncate max-w-[200px]">{rest.address}</span>
                        </div>

                        <div className="flex gap-2">
                          <span className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold uppercase tracking-wider">
                            AI Pick
                          </span>
                          <span className="px-3 py-1 rounded-full bg-secondary/10 border border-secondary/20 text-secondary text-[10px] font-bold uppercase tracking-wider">
                            Free Delivery
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
};

export default DashboardPage;
