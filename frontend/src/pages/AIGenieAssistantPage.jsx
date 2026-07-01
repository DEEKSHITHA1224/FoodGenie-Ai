import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import { 
  Sparkles, Send, ArrowLeft, ShoppingBag, ShoppingCart, 
  Trash2, Plus, Star, HelpCircle, Check, Compass, ListOrdered, LogOut, RefreshCw
} from 'lucide-react';
import api from '../services/api';

const AIGenieAssistantPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { addToCart, cartItems } = useCart();
  const { showToast } = useNotification();

  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'genie',
      text: "Hello! I'm your AI Food Genie. Tell me what you're craving, dietary restrictions, or price targets, and I'll scour the menus to construct the perfect recommendation!",
      items: null
    }
  ]);
  const [loading, setLoading] = useState(false);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: prompt,
      items: null
    };

    setMessages((prev) => [...prev, userMsg]);
    const currentPrompt = prompt;
    setPrompt('');
    setLoading(true);

    try {
      // Call AI chatbot endpoint that retrieves database context dynamically
      const res = await api.post('/api/ai/chat', { 
        message: currentPrompt,
        history: messages
      });
      if (res.data?.success) {
        const { reply, items } = res.data.data;

        const genieMsg = {
          id: Date.now() + 1,
          sender: 'genie',
          text: reply,
          items: items && items.length > 0 ? items : null
        };

        setMessages((prev) => [...prev, genieMsg]);
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [...prev, {
        id: Date.now() + 1,
        sender: 'genie',
        text: "I encountered an issue trying to access the culinary network. Please make sure the Groq API key is correctly configured in your environment.",
        items: null
      }]);
    } finally {
      setLoading(false);
    }
  };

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
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-on-surface-variant hover:bg-white/5 hover:text-white font-medium text-sm text-left transition-all"
          >
            <Compass className="h-5 w-5" />
            Discover
          </button>
          
          <button 
            onClick={() => navigate('/assistant')}
            className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/10 text-primary font-semibold text-sm text-left transition-all"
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

        {/* User profile section */}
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

      {/* Main chat window */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="flex justify-between items-center px-6 py-4 bg-background border-b border-border-subtle shrink-0">
          <div className="flex items-center gap-2">
            <button onClick={() => navigate('/dashboard')} className="md:hidden text-on-surface-variant mr-1">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <Sparkles className="text-primary h-5 w-5 fill-current animate-pulse" />
            <div>
              <h1 className="font-display text-sm md:text-base text-white">AI Genie Assistant</h1>
              <p className="text-[10px] text-on-surface-variant">Active Agent: Llama 3.3 Versatile</p>
            </div>
          </div>
          
          <button 
            onClick={() => navigate('/cart')} 
            className="p-2 hover:bg-white/5 rounded-full relative"
          >
            <ShoppingBag className="text-on-background h-5 w-5" />
            {cartItems.length > 0 && (
              <span className="absolute top-0 right-0 bg-primary text-background font-bold text-[9px] h-4 w-4 rounded-full flex items-center justify-center">
                {cartItems.length}
              </span>
            )}
          </button>
        </header>

        {/* Messages list */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-surface-container-lowest/30">
          {messages.map((msg) => (
            <div 
              key={msg.id}
              className={`flex flex-col gap-1.5 ${
                msg.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div 
                className={`p-4 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-primary/20 border border-primary/20 text-white rounded-tr-none'
                    : 'glass-card text-on-background rounded-tl-none'
                }`}
              >
                <p>{msg.text}</p>

                {/* Recommendations Grid inside chat bubbles */}
                {msg.items && (
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {msg.items.map((item) => (
                      <div key={item._id} className="bg-surface-container-high/60 border border-border-subtle rounded-xl overflow-hidden flex flex-col justify-between group">
                        <div className="h-28 relative">
                          <img className="w-full h-full object-cover" alt={item.name} src={item.image} />
                          <div className="absolute top-2 right-2 bg-background/80 px-2 py-0.5 rounded text-[10px] font-bold text-white">
                            ₹{item.price}
                          </div>
                        </div>
                        <div className="p-3 flex-1 flex flex-col justify-between space-y-2">
                          <div>
                            <span className="text-[9px] text-primary font-bold uppercase truncate block">
                              {item.restaurantId?.name}
                            </span>
                            <h4 className="text-xs font-bold text-white mt-0.5 truncate">{item.name}</h4>
                            <p className="text-[10px] text-on-surface-variant line-clamp-2 mt-1">{item.description}</p>
                          </div>
                          
                          <button
                            onClick={() => addToCart(item, item.restaurantId?._id || item.restaurantId)}
                            className="w-full py-1.5 bg-primary text-background font-bold rounded text-[10px] hover:brightness-110 active:scale-95 transition-transform flex items-center justify-center gap-1"
                          >
                            <Plus className="h-3 w-3" /> Add to Cart
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <span className="text-[9px] text-on-surface-variant font-semibold tracking-wider font-sans uppercase px-1">
                {msg.sender === 'user' ? 'You' : 'Genie'}
              </span>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-on-surface-variant italic">
              <RefreshCw className="h-3.5 w-3.5 animate-spin text-primary" />
              <span>Genie is thinking...</span>
            </div>
          )}
        </div>

        {/* Input box */}
        <form onSubmit={handleSendMessage} className="p-4 bg-background border-t border-border-subtle shrink-0 flex gap-2">
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={loading}
            className="w-full bg-surface-container border border-border-subtle rounded-xl px-4 py-3 text-xs text-on-surface focus:outline-none focus:border-primary placeholder:text-on-surface-variant/40"
            placeholder="Type your craving details (e.g. 'I want healthy vegan salads under 400')..."
            type="text"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="p-3.5 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#F97316] text-white active:scale-95 transition-all shadow-md shrink-0 flex items-center justify-center"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </form>

      </div>
    </div>
  );
};

export default AIGenieAssistantPage;
