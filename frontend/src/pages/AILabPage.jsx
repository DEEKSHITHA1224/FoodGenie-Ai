import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { 
  Sparkles, ArrowLeft, RefreshCw, BarChart3, AlertTriangle, 
  CheckCircle, HelpCircle, MessageSquare, ThumbsUp, ThumbsDown, 
  Lightbulb, Brain, UtensilsCrossed, LayoutDashboard, LogOut
} from 'lucide-react';
import api from '../services/api';

const AILabPage = () => {
  const { user, logout } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [insights, setInsights] = useState(null);

  useEffect(() => {
    fetchOwnerRestaurant();
  }, []);

  const fetchOwnerRestaurant = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/restaurants/my');
      if (res.data?.success && res.data.data.length > 0) {
        setRestaurant(res.data.data[0]);
        // Trigger initial analysis
        handleAnalyzeReviews(res.data.data[0]._id);
      } else {
        showToast('Please register a restaurant first.', 'info');
        navigate('/admin');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeReviews = async (restId) => {
    const idToUse = restId || restaurant?._id;
    if (!idToUse) return;

    setAnalyzing(true);
    try {
      const res = await api.post('/api/ai/review-analysis', {
        restaurantId: idToUse
      });
      if (res.data?.success) {
        setInsights(res.data.data);
        showToast('NLP Review Analysis completed!', 'success');
      }
    } catch (err) {
      console.error(err);
      showToast('AI analysis request failed or timed out.', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="bg-[#0b1326] text-[#dae2fd] min-h-screen flex font-sans select-none">
      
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
                onClick={() => navigate('/admin')}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left text-on-surface-variant hover:bg-white/5 transition-all"
              >
                <UtensilsCrossed className="h-5 w-5" />
                Menu Management
              </button>

              <button 
                onClick={() => navigate('/admin')}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left text-on-surface-variant hover:bg-white/5 transition-all"
              >
                <LayoutDashboard className="h-5 w-5" />
                Orders Panel
              </button>

              <button 
                onClick={() => navigate('/ai-lab')}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/10 text-primary font-semibold text-sm text-left transition-all"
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

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-y-auto max-h-screen">
        <header className="sticky top-0 bg-background/80 backdrop-blur-xl border-b border-border-subtle p-6 flex justify-between items-center z-10 shrink-0">
          <div>
            <h1 className="font-display text-xl text-white">AI Feature Studio</h1>
            <p className="text-xs text-on-surface-variant mt-0.5">NLP Reviews sentiment analysis & ratings dashboard.</p>
          </div>
          {restaurant && (
            <button
              onClick={() => handleAnalyzeReviews(restaurant._id)}
              disabled={analyzing}
              className="px-4 py-2 bg-primary/10 border border-primary/30 text-primary text-xs font-semibold rounded-lg hover:bg-primary/20 transition-all flex items-center gap-1.5"
            >
              {analyzing ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Re-Analyze Reviews
            </button>
          )}
        </header>

        <main className="p-6 md:p-12 flex-grow max-w-7xl w-full mx-auto space-y-8">
          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
            </div>
          ) : !insights ? (
            <div className="glass-card max-w-md mx-auto p-12 text-center space-y-4">
              <MessageSquare className="h-12 w-12 text-on-surface-variant mx-auto" />
              <h3 className="font-display text-base text-white">No reviews insights compiled</h3>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Add reviews under customer menu screens to view NLP aggregations.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              
              {/* Overall Summary */}
              <section className="glass-card p-8 rounded-2xl border border-border-subtle relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl"></div>
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center gap-2">
                    <Brain className="text-primary h-6 w-6" />
                    <span className="text-[10px] font-bold text-primary tracking-wider uppercase font-sans">Genie Analysis Summary</span>
                  </div>
                  <h2 className="font-display text-2xl text-white">Guest Sentiment Overview</h2>
                  <p className="text-sm text-on-surface-variant leading-relaxed max-w-4xl">
                    {insights.summary}
                  </p>
                </div>
              </section>

              {/* Bento Grid: Sentiment & Metrics */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Sentiment card */}
                <div className="glass-card p-6 rounded-xl border border-border-subtle flex flex-col justify-between h-48">
                  <div>
                    <span className="text-[9px] font-bold text-on-surface-variant tracking-wider uppercase">OVERALL SENTIMENT</span>
                    <h3 className="font-display text-3xl text-white mt-2 flex items-center gap-2">
                      {insights.overallSentiment === 'Positive' ? (
                        <>
                          <ThumbsUp className="text-accent-green h-8 w-8" />
                          <span className="text-accent-green">{insights.overallSentiment}</span>
                        </>
                      ) : insights.overallSentiment === 'Negative' ? (
                        <>
                          <ThumbsDown className="text-red-400 h-8 w-8" />
                          <span className="text-red-400">{insights.overallSentiment}</span>
                        </>
                      ) : (
                        <>
                          <MessageSquare className="text-accent-yellow h-8 w-8" />
                          <span className="text-accent-yellow">{insights.overallSentiment}</span>
                        </>
                      )}
                    </h3>
                  </div>
                  <p className="text-[10px] text-on-surface-variant">Parsed from real-time customer submission reviews</p>
                </div>

                {/* Score card */}
                <div className="glass-card p-6 rounded-xl border border-border-subtle flex flex-col justify-between h-48">
                  <div>
                    <span className="text-[9px] font-bold text-on-surface-variant tracking-wider uppercase">NLP SCORE WEIGHT</span>
                    <h3 className="font-display text-3xl text-white mt-2 font-black">{insights.averageScore || restaurant.rating}/5</h3>
                  </div>
                  <div className="w-full bg-surface-container rounded-full h-1.5">
                    <div 
                      className="bg-primary h-1.5 rounded-full" 
                      style={{ width: `${((insights.averageScore || restaurant.rating) / 5) * 100}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-on-surface-variant">Weighted score considering comment sentiments</p>
                </div>

                {/* Recommendations indicator */}
                <div className="glass-card p-6 rounded-xl border border-border-subtle flex flex-col justify-between h-48 bg-gradient-to-br from-primary/5 to-secondary/5">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[9px] font-bold text-primary tracking-wider uppercase">GENIE REPAIR SUGGESTIONS</span>
                      <h4 className="font-display text-sm text-white mt-2">Actionable insights generated successfully.</h4>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <span className="px-2.5 py-1 bg-primary/10 border border-primary/20 text-primary text-[10px] font-bold uppercase tracking-wider rounded">NLP Optimized</span>
                  </div>
                </div>

              </section>

              {/* Bento Grid: Strengths & Weaknesses */}
              <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Strengths */}
                <div className="glass-card p-6 rounded-2xl border border-border-subtle space-y-4">
                  <h3 className="font-display text-sm text-accent-green uppercase tracking-wider flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    Key Strengths Highlighted
                  </h3>
                  <ul className="space-y-2">
                    {insights.strengths.map((str, idx) => (
                      <li key={idx} className="text-xs text-on-surface-variant flex items-center gap-2 bg-surface-container/30 p-2.5 rounded-lg">
                        <ThumbsUp className="h-4 w-4 text-accent-green shrink-0" />
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Weaknesses */}
                <div className="glass-card p-6 rounded-2xl border border-border-subtle space-y-4">
                  <h3 className="font-display text-sm text-red-400 uppercase tracking-wider flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" />
                    Areas to Improve
                  </h3>
                  <ul className="space-y-2">
                    {insights.weaknesses.map((weak, idx) => (
                      <li key={idx} className="text-xs text-on-surface-variant flex items-center gap-2 bg-surface-container/30 p-2.5 rounded-lg">
                        <ThumbsDown className="h-4 w-4 text-red-400 shrink-0" />
                        <span>{weak}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </section>

              {/* Actionable Insights */}
              <section className="glass-card p-6 rounded-2xl border border-border-subtle space-y-4">
                <h3 className="font-display text-sm text-white uppercase tracking-wider flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-accent-yellow fill-accent-yellow/20" />
                  Actionable Business Insights
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {insights.actionableInsights.map((insight, idx) => (
                    <div key={idx} className="p-4 bg-surface-container/40 rounded-xl border border-border-subtle/50 flex gap-3">
                      <span className="w-6 h-6 rounded-full bg-primary/20 text-primary font-bold text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <p className="text-xs text-on-surface-variant leading-relaxed">{insight}</p>
                    </div>
                  ))}
                </div>
              </section>

            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AILabPage;
