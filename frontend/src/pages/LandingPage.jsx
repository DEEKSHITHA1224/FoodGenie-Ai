import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Utensils, ArrowRight, Star, FileText, BarChart2, Brain, Search, HelpCircle } from 'lucide-react';

const LandingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      const homeSec = document.getElementById('home');
      const featuresSec = document.getElementById('features');
      const howItWorksSec = document.getElementById('how-it-works');

      const scrollPos = window.scrollY + 200; // offset for highlighting trigger

      if (howItWorksSec && scrollPos >= howItWorksSec.offsetTop) {
        setActiveSection('how-it-works');
      } else if (featuresSec && scrollPos >= featuresSec.offsetTop) {
        setActiveSection('features');
      } else {
        setActiveSection('home');
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleGetStarted = () => {
    if (user) {
      if (user.role === 'restaurant' || user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="bg-background text-on-background min-h-screen selection:bg-primary/30 selection:text-primary">
      {/* TopNavBar */}
      <nav className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-6 md:px-12 py-4 bg-background/80 backdrop-blur-xl border-b border-border-subtle">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => scrollToSection('home')}>
          <Sparkles className="text-primary h-6 w-6 fill-current animate-pulse" />
          <span className="font-display text-xl font-black tracking-tight">Food Genie</span>
        </div>
        <div className="hidden md:flex gap-8 items-center">
          <button 
            onClick={() => scrollToSection('home')}
            className={`pb-1 text-sm font-sans font-medium transition-all ${
              activeSection === 'home' 
                ? 'text-primary font-bold border-b-2 border-primary' 
                : 'text-on-surface-variant hover:text-on-background'
            }`}
          >
            Home
          </button>
          <button 
            onClick={() => scrollToSection('features')}
            className={`pb-1 text-sm font-sans font-medium transition-all ${
              activeSection === 'features' 
                ? 'text-primary font-bold border-b-2 border-primary' 
                : 'text-on-surface-variant hover:text-on-background'
            }`}
          >
            AI Features
          </button>
          <button 
            onClick={() => scrollToSection('how-it-works')}
            className={`pb-1 text-sm font-sans font-medium transition-all ${
              activeSection === 'how-it-works' 
                ? 'text-primary font-bold border-b-2 border-primary' 
                : 'text-on-surface-variant hover:text-on-background'
            }`}
          >
            How It Works
          </button>
        </div>
        <div className="flex items-center gap-4">
          {user ? (
            <button
              onClick={handleGetStarted}
              className="px-5 py-2 rounded-full bg-primary/10 border border-primary/20 hover:bg-primary/20 text-primary font-medium text-sm transition-all"
            >
              Go to Dashboard
            </button>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="px-5 py-2 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#F97316] text-white font-medium text-sm transition-all shadow-md active:scale-95"
            >
              Sign In
            </button>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative pt-32 pb-20 overflow-hidden flex flex-col items-center justify-center text-center">
        <div className="max-w-7xl mx-auto px-6 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-card border border-primary/20 mb-8">
            <Sparkles className="text-primary h-4 w-4 fill-current" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-primary font-sans">Next-Gen AI Food Discovery</span>
          </div>
          <h1 className="font-display text-4xl md:text-6xl max-w-4xl mb-6 font-black leading-tight text-white">
            Grant Your <span className="ai-gradient-text">Food Wishes</span> <br />with Pure AI
          </h1>
          <p className="text-base md:text-lg text-on-surface-variant max-w-2xl mb-10 leading-relaxed font-sans">
            Beyond searching—discovering. Our neural engines analyze your palate, reviews, and nutritional needs to curate the perfect culinary journey for every craving.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleGetStarted}
              className="px-8 py-4 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#F97316] text-white font-semibold text-sm shadow-lg shadow-primary/20 flex items-center gap-2 active:scale-95 transition-transform"
            >
              Explore Food <Utensils className="h-4 w-4" />
            </button>
            <button
              onClick={handleGetStarted}
              className="px-8 py-4 rounded-full glass-card border border-border-subtle hover:bg-white/5 font-semibold text-sm transition-all flex items-center gap-2 active:scale-95"
            >
              Try AI <Sparkles className="h-4 w-4 text-primary fill-current" />
            </button>
          </div>
          <div className="mt-20 w-full max-w-5xl rounded-2xl overflow-hidden glass-card p-2 border border-border-subtle shadow-2xl relative">
            <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent pointer-events-none"></div>
            <img 
              className="w-full rounded-xl object-cover h-[300px] md:h-[450px]" 
              alt="Futuristic UI dashboard of a food delivery application displayed on a sleek glass tablet" 
              src="https://images.unsplash.com/photo-1498837167922-ddd27525d352?q=80&w=1200&auto=format&fit=crop"
            />
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
          <div>
            <h2 className="font-display text-3xl text-white">Curated Categories</h2>
            <p className="text-sm text-on-surface-variant mt-2">Whatever you crave, our Genie delivers.</p>
          </div>
          <button onClick={handleGetStarted} className="text-primary flex items-center gap-1 font-semibold text-sm hover:underline">
            View All <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {[
            { name: 'Pizza', img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=200&auto=format&fit=crop' },
            { name: 'Burger', img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=200&auto=format&fit=crop' },
            { name: 'Indian', img: 'https://images.unsplash.com/photo-1585938338392-50a59970d8ee?q=80&w=200&auto=format&fit=crop' },
            { name: 'Chinese', img: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=200&auto=format&fit=crop' },
            { name: 'Desserts', img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=200&auto=format&fit=crop' },
            { name: 'Healthy', img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=200&auto=format&fit=crop' }
          ].map((cat, i) => (
            <div key={i} className="group cursor-pointer text-center" onClick={handleGetStarted}>
              <div className="aspect-square rounded-full mb-4 overflow-hidden border-2 border-transparent group-hover:border-primary transition-all duration-300 relative">
                <img className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={cat.name} src={cat.img} />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/10 transition-colors"></div>
              </div>
              <h3 className="text-sm font-semibold text-white">{cat.name}</h3>
            </div>
          ))}
        </div>
      </section>

      {/* Trending Restaurants Section */}
      <section className="py-20 bg-surface-container-lowest">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="font-display text-3xl text-white mb-12">Trending Near You</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { name: 'Luminary Bistro', cuisine: 'Modern European', time: '25-35 min', rating: 4.8, tags: ["Chef's Choice", "Free Delivery"], img: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=400&auto=format&fit=crop' },
              { name: 'Neon Sakura', cuisine: 'Premium Sushi', time: '15-25 min', rating: 4.9, tags: ["Top Rated", "Sustainable"], img: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=400&auto=format&fit=crop' },
              { name: 'Crest Bakeries', cuisine: 'Bakery & Cafe', time: '20-30 min', rating: 4.7, tags: ["Trending", "AI Pick"], img: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=400&auto=format&fit=crop' }
            ].map((rest, i) => (
              <div key={i} className="glass-card rounded-2xl overflow-hidden group ai-border-glow transition-all duration-300 cursor-pointer" onClick={handleGetStarted}>
                <div className="h-52 relative overflow-hidden">
                  <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={rest.name} src={rest.img} />
                  <div className="absolute top-4 right-4 bg-background/80 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1 border border-border-subtle">
                    <Star className="text-accent-yellow h-3.5 w-3.5 fill-current" />
                    <span className="text-xs font-semibold text-white">{rest.rating}</span>
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-display text-lg text-white mb-1">{rest.name}</h3>
                      <p className="text-on-surface-variant text-xs">{rest.cuisine} • {rest.time}</p>
                    </div>
                    <div className="p-2 rounded-full glass-card border border-primary/20">
                      <Sparkles className="text-primary h-4 w-4 fill-current" />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {rest.tags.map((tag, j) => (
                      <span key={j} className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold uppercase tracking-wider">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Features Section */}
      <section id="features" className="py-20 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl text-white mb-4">Why Food Genie?</h2>
            <p className="text-base text-on-surface-variant max-w-xl mx-auto font-sans">Proprietary AI technology that understands food better than any human critic.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="glass-card p-8 rounded-3xl border-l-4 border-l-primary flex gap-6 hover:translate-x-1 transition-transform">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                <FileText className="text-primary h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-lg text-white mb-2">Dish Description Generator</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">AI-generated sensory descriptions that tell the story of every ingredient, aroma, and texture before you even order.</p>
              </div>
            </div>
            <div className="glass-card p-8 rounded-3xl border-l-4 border-l-secondary flex gap-6 hover:translate-x-1 transition-transform">
              <div className="w-14 h-14 rounded-2xl bg-secondary/10 flex items-center justify-center shrink-0">
                <BarChart2 className="text-secondary h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-lg text-white mb-2">Review Analyzer</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">Our NLP engine processes thousands of reviews instantly to give you the honest "vibe check" and dish recommendations.</p>
              </div>
            </div>
            <div className="glass-card p-8 rounded-3xl border-l-4 border-l-accent-green flex gap-6 hover:translate-x-1 transition-transform">
              <div className="w-14 h-14 rounded-2xl bg-accent-green/10 flex items-center justify-center shrink-0">
                <Brain className="text-accent-green h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-lg text-white mb-2">Smart Recommender</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">Learns your palate over time to predict what you'll love next, even in cuisines you've never tried before.</p>
              </div>
            </div>
            <div className="glass-card p-8 rounded-3xl border-l-4 border-l-accent-yellow flex gap-6 hover:translate-x-1 transition-transform">
              <div className="w-14 h-14 rounded-2xl bg-accent-yellow/10 flex items-center justify-center shrink-0">
                <Search className="text-accent-yellow h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-lg text-white mb-2">Natural Language Search</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">Search like a human. Try "Something spicy but light with no cilantro" and let the Genie find the perfect match.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 bg-surface-container">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="font-display text-3xl text-white mb-4">How It Works</h2>
            <p className="text-sm text-on-surface-variant font-sans">Your perfect meal is just 4 simple steps away.</p>
          </div>
          <div className="relative flex flex-col md:flex-row justify-between gap-12">
            <div className="hidden md:block absolute top-10 left-0 w-full h-0.5 bg-gradient-to-r from-primary/10 via-primary to-primary/10 -z-10"></div>
            {[
              { num: '01', title: 'Describe Wish', desc: 'Tell the AI what you\'re craving in plain English.' },
              { num: '02', title: 'AI Matching', desc: 'Our Genie scans menus in real-time to find matches.' },
              { num: '03', title: 'Seamless Pay', desc: 'Secure checkout with standard digital wallets.' },
              { num: '04', title: 'Real-time Track', desc: 'Watch your food wish arrive fresh at your door.' }
            ].map((step, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center text-center group">
                <div className="w-16 h-16 rounded-full bg-background border-2 border-primary flex items-center justify-center mb-6 z-10 group-hover:scale-110 transition-all shadow-md">
                  <span className="font-display text-lg text-primary">{step.num}</span>
                </div>
                <h3 className="font-display text-base text-white mb-2">{step.title}</h3>
                <p className="text-xs text-on-surface-variant max-w-[200px] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border-subtle text-center text-xs text-on-surface-variant">
        <p>&copy; {new Date().getFullYear()} Food Genie AI Platform. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
