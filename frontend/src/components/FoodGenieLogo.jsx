import React from 'react';

const FoodGenieLogo = ({ className = "h-8 w-8", showText = false, textClassName = "text-xl font-black" }) => {
  return (
    <div className="flex items-center gap-2.5">
      <svg 
        className={`${className} transition-transform hover:scale-105 duration-300`} 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="genieGlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="50%" stopColor="#EC4899" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>

          <linearGradient id="lampGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>

          <filter id="neonGlow" x0="-20%" y0="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Glowing Ring */}
        <circle cx="50" cy="50" r="44" stroke="url(#genieGlow)" strokeWidth="4" strokeDasharray="6 4" opacity="0.6" className="animate-spin-slow" />
        
        {/* Magic Smoke Aura */}
        <path 
          d="M 50 18 C 30 25 35 45 42 50 C 48 54 52 58 48 65 C 45 70 38 72 32 68" 
          stroke="url(#genieGlow)" 
          strokeWidth="3.5" 
          strokeLinecap="round"
          filter="url(#neonGlow)"
          opacity="0.8"
        />

        {/* Genie Lamp / Cloche Base */}
        <path 
          d="M 22 68 C 22 62 30 55 50 55 C 70 55 78 62 78 68 C 78 72 70 76 50 76 C 30 76 22 72 22 68 Z" 
          fill="url(#genieGlow)" 
          filter="url(#neonGlow)"
        />
        
        {/* Golden Cloche Lid Handle / Magic Star */}
        <path 
          d="M 50 25 L 53 34 L 62 34 L 55 39 L 57 48 L 50 43 L 43 48 L 45 39 L 38 34 L 47 34 Z" 
          fill="url(#lampGold)" 
        />

        {/* Sparkles */}
        <circle cx="72" cy="28" r="3.5" fill="#F97316" className="animate-pulse" />
        <circle cx="28" cy="36" r="2.5" fill="#EC4899" className="animate-pulse" />
        <circle cx="78" cy="58" r="2" fill="#8B5CF6" />
      </svg>

      {showText && (
        <span className={`font-display tracking-tight text-white ${textClassName}`}>
          Food <span className="bg-gradient-to-r from-[#8B5CF6] via-[#EC4899] to-[#F97316] bg-clip-text text-transparent">Genie AI</span>
        </span>
      )}
    </div>
  );
};

export default FoodGenieLogo;
