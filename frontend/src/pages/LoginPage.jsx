import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sparkles, Mail, Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react';

const LoginPage = ({ isSignup: initialIsSignup = false }) => {
  const [isSignup, setIsSignup] = useState(initialIsSignup);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer'); // customer, restaurant
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      if (user.role === 'restaurant' || user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password || (isSignup && !name)) {
      alert("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    let success = false;
    if (isSignup) {
      success = await register(name, email, password, role);
    } else {
      success = await login(email, password);
    }
    setLoading(false);
  };

  return (
    <div className="bg-background text-on-background min-h-screen flex font-sans select-none overflow-x-hidden">
      {/* Left Side: Illustration Section */}
      <section className="hidden lg:flex lg:w-1/2 h-screen bg-surface-container-lowest relative items-center justify-center overflow-hidden border-r border-border-subtle">
        <div className="relative z-10 flex flex-col items-center text-center p-12">
          <div className="relative w-[380px] h-[380px] mb-8">
            <img 
              className="w-full h-full object-contain drop-shadow-[0_0_50px_rgba(139,92,246,0.25)] rounded-2xl" 
              alt="AI robot chef presenting food" 
              src="https://images.unsplash.com/photo-1495521821757-a1efb6729352?q=80&w=600&auto=format&fit=crop"
            />
          </div>
          <h1 className="font-display text-4xl text-white mb-4">
            Elevate Your <span className="text-primary italic">Palate</span>
          </h1>
          <p className="text-on-surface-variant text-sm max-w-sm leading-relaxed">
            The next generation of AI-powered culinary discovery. Your personal chef, available 24/7.
          </p>
        </div>
        {/* Floating Decorative Particles */}
        <div className="absolute bottom-10 left-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute top-20 right-20 w-48 h-48 bg-secondary/10 rounded-full blur-3xl"></div>
      </section>

      {/* Right Side: Form Section */}
      <section className="w-full lg:w-1/2 h-screen flex flex-col items-center justify-center bg-bg-primary p-6 relative overflow-y-auto">
        {/* Branding for Mobile */}
        <div className="absolute top-8 left-8 lg:hidden flex items-center gap-2" onClick={() => navigate('/')}>
          <Sparkles className="text-primary h-5 w-5 fill-current" />
          <span className="font-display text-lg font-bold text-white">Food Genie</span>
        </div>

        <div className="w-full max-w-md glass-card p-8 rounded-2xl ai-border-glow transition-all duration-500 my-auto">
          <div className="mb-8">
            <h2 className="font-display text-2xl text-white mb-2">
              {isSignup ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="text-on-surface-variant text-xs font-sans">
              {isSignup 
                ? 'Join Food Genie to start your AI culinary journey.' 
                : 'Please enter your credentials to access your kitchen.'}
            </p>
          </div>

          {/* Form */}
          <form className="space-y-4" onSubmit={handleSubmit}>
            {isSignup && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold tracking-widest text-on-surface-variant uppercase font-sans">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant h-4 w-4" />
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-surface-container-high border border-border-subtle text-on-surface py-3 pl-10 pr-4 rounded-lg focus:outline-none focus:border-primary transition-all text-sm font-sans placeholder:text-on-surface-variant/50"
                    placeholder="John Doe"
                    type="text"
                    required
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold tracking-widest text-on-surface-variant uppercase font-sans">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant h-4 w-4" />
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-surface-container-high border border-border-subtle text-on-surface py-3 pl-10 pr-4 rounded-lg focus:outline-none focus:border-primary transition-all text-sm font-sans placeholder:text-on-surface-variant/50"
                  placeholder="name@company.com"
                  type="email"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold tracking-widest text-on-surface-variant uppercase font-sans">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant h-4 w-4" />
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-surface-container-high border border-border-subtle text-on-surface py-3 pl-10 pr-10 rounded-lg focus:outline-none focus:border-primary transition-all text-sm font-sans placeholder:text-on-surface-variant/50"
                  placeholder="••••••••"
                  type={showPassword ? 'text' : 'password'}
                  required
                />
                <button
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {isSignup && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold tracking-widest text-on-surface-variant uppercase font-sans">Account Role</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setRole('customer')}
                    className={`py-2.5 rounded-lg border text-xs font-semibold font-sans transition-all ${
                      role === 'customer'
                        ? 'bg-primary/20 border-primary text-primary'
                        : 'bg-surface-container-high border-border-subtle text-on-surface-variant'
                    }`}
                  >
                    Customer
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('restaurant')}
                    className={`py-2.5 rounded-lg border text-xs font-semibold font-sans transition-all ${
                      role === 'restaurant'
                        ? 'bg-secondary/20 border-secondary text-secondary'
                        : 'bg-surface-container-high border-border-subtle text-on-surface-variant'
                    }`}
                  >
                    Restaurant Owner
                  </button>
                </div>
              </div>
            )}

            <button
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#8B5CF6] to-[#F97316] text-white font-semibold py-3.5 rounded-lg text-sm shadow-md active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
              type="submit"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
              ) : (
                <>
                  {isSignup ? 'Register Account' : 'Login to Account'}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Switch link */}
          <div className="mt-8 text-center text-xs">
            <span className="text-on-surface-variant">
              {isSignup ? 'Already have an account?' : "Don't have an account?"}
            </span>
            <button
              onClick={() => {
                setIsSignup(!isSignup);
                // Clear state
                setName('');
                setEmail('');
                setPassword('');
              }}
              className="text-primary hover:text-primary-fixed-dim transition-colors font-semibold ml-1.5"
            >
              {isSignup ? 'Sign In' : 'Sign Up'}
            </button>
          </div>
        </div>

        {/* Copyright footer */}
        <div className="absolute bottom-6 text-[10px] text-on-surface-variant opacity-50 tracking-widest font-sans uppercase">
          © {new Date().getFullYear()} Food Genie AI. Secure Environment.
        </div>
      </section>
    </div>
  );
};

export default LoginPage;
