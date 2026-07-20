import React from 'react';

const HeroIllustration = ({ className = "w-full max-w-xl mx-auto" }) => {
  return (
    <div className={`relative ${className}`}>
      {/* Background Neon Halo */}
      <div className="absolute inset-0 bg-gradient-to-tr from-[#8B5CF6]/30 via-[#EC4899]/20 to-[#F97316]/30 rounded-full blur-3xl -z-10 animate-pulse duration-1000"></div>

      <svg 
        viewBox="0 0 600 500" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto drop-shadow-[0_20px_50px_rgba(139,92,246,0.3)]"
      >
        <defs>
          <linearGradient id="heroGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="50%" stopColor="#EC4899" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>

          <linearGradient id="glassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.03" />
          </linearGradient>

          <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FCD34D" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>

          <filter id="glow">
            <feGaussianBlur stdDeviation="8" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Floating AI Network Connections */}
        <g stroke="url(#heroGrad1)" strokeWidth="1.5" opacity="0.4" strokeDasharray="4 4">
          <line x1="150" y1="120" x2="300" y2="220" />
          <line x1="450" y1="130" x2="300" y2="220" />
          <line x1="300" y1="220" x2="200" y2="380" />
          <line x1="300" y1="220" x2="420" y2="380" />
        </g>

        {/* Central Futuristic Cloche Base Tray */}
        <ellipse cx="300" cy="340" rx="180" ry="45" fill="url(#heroGrad1)" opacity="0.2" />
        <ellipse cx="300" cy="330" rx="160" ry="35" fill="#1E1B4B" stroke="url(#heroGrad1)" strokeWidth="3" filter="url(#glow)" />
        <ellipse cx="300" cy="325" rx="140" ry="28" fill="url(#glassGrad)" stroke="#ffffff" strokeOpacity="0.2" />

        {/* Glowing Futuristic Gourmet Cloche Dome */}
        <path 
          d="M 170 320 C 170 180, 430 180, 430 320 Z" 
          fill="url(#glassGrad)" 
          stroke="url(#heroGrad1)" 
          strokeWidth="3"
          filter="url(#glow)"
        />

        {/* Golden Crown Ring Handle */}
        <circle cx="300" cy="180" r="18" fill="url(#goldGrad)" filter="url(#glow)" />
        <circle cx="300" cy="180" r="10" fill="#0F172A" />
        <path d="M 300 162 L 303 172 L 312 172 L 305 177 L 307 186 L 300 181 L 293 186 L 295 177 L 288 172 L 297 172 Z" fill="url(#goldGrad)" />

        {/* Floating Interactive Food Feature Badges */}
        {/* Badge 1: AI Recipe / Calorie Scan */}
        <g transform="translate(70, 100)">
          <rect width="160" height="60" rx="16" fill="#1E1B4B" fillOpacity="0.9" stroke="url(#heroGrad1)" strokeWidth="1.5" />
          <circle cx="35" cy="30" r="16" fill="#8B5CF6" fillOpacity="0.3" />
          <text x="35" y="35" textAnchor="middle" fill="#C084FC" fontSize="16" fontWeight="bold">✨</text>
          <text x="62" y="27" fill="#ffffff" fontSize="12" fontWeight="bold">AI Taste Engine</text>
          <text x="62" y="42" fill="#94A3B8" fontSize="10">Match 99.4%</text>
        </g>

        {/* Badge 2: Personalized Nutrition */}
        <g transform="translate(370, 80)">
          <rect width="170" height="60" rx="16" fill="#1E1B4B" fillOpacity="0.9" stroke="url(#goldGrad)" strokeWidth="1.5" />
          <circle cx="35" cy="30" r="16" fill="#F59E0B" fillOpacity="0.3" />
          <text x="35" y="35" textAnchor="middle" fill="#FCD34D" fontSize="16" fontWeight="bold">🥗</text>
          <text x="62" y="27" fill="#ffffff" fontSize="12" fontWeight="bold">Smart Macro Sync</text>
          <text x="62" y="42" fill="#10B981" fontSize="10">High Protein • 520 kcal</text>
        </g>

        {/* Badge 3: Instant Order Express */}
        <g transform="translate(360, 360)">
          <rect width="160" height="60" rx="16" fill="#1E1B4B" fillOpacity="0.9" stroke="#10B981" strokeWidth="1.5" />
          <circle cx="35" cy="30" r="16" fill="#10B981" fillOpacity="0.3" />
          <text x="35" y="35" textAnchor="middle" fill="#34D399" fontSize="16" fontWeight="bold">🚀</text>
          <text x="62" y="27" fill="#ffffff" fontSize="12" fontWeight="bold">Hyper Express</text>
          <text x="62" y="42" fill="#34D399" fontSize="10">Live Delivery 18 mins</text>
        </g>

        {/* Floating Sparkle Particles */}
        <circle cx="140" cy="250" r="4" fill="#EC4899" filter="url(#glow)" />
        <circle cx="460" cy="240" r="5" fill="#8B5CF6" filter="url(#glow)" />
        <circle cx="280" cy="110" r="3" fill="#F59E0B" />
        <circle cx="320" cy="420" r="4" fill="#10B981" />
      </svg>
    </div>
  );
};

export default HeroIllustration;
