import React from 'react';

const Logo = ({ size = 'md', showText = true, light = false }) => {
  const dimensions = size === 'sm' ? 32 : size === 'lg' ? 56 : 42;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <svg
        width={dimensions}
        height={dimensions}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ flexShrink: 0 }}
      >
        <defs>
          <linearGradient id="logoYarnGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#818cf8" />
            <stop offset="50%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#312e81" />
          </linearGradient>
          <linearGradient id="logoGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>

        {/* Outer Loom Weave Ring */}
        <circle cx="50" cy="50" r="46" stroke="url(#logoYarnGrad)" strokeWidth="2.5" strokeDasharray="6 3" opacity="0.7" />
        <circle cx="50" cy="50" r="40" fill={light ? "#ffffff" : "#0f172a"} />

        {/* Fabric Weave Motif */}
        <path d="M26 40 Q50 36 74 40" stroke={light ? "#c7d2fe" : "#3730a3"} strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
        <path d="M24 50 Q50 46 76 50" stroke={light ? "#c7d2fe" : "#3730a3"} strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
        <path d="M26 60 Q50 56 74 60" stroke={light ? "#c7d2fe" : "#3730a3"} strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />

        <path d="M40 26 Q36 50 40 74" stroke={light ? "#c7d2fe" : "#3730a3"} strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
        <path d="M50 24 Q46 50 50 76" stroke={light ? "#c7d2fe" : "#3730a3"} strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
        <path d="M60 26 Q56 50 60 74" stroke={light ? "#c7d2fe" : "#3730a3"} strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />

        {/* Central Yarn Ball */}
        <circle cx="50" cy="50" r="21" fill="url(#logoYarnGrad)" />
        <path d="M36 44 C42 36, 58 36, 64 44 C58 52, 42 52, 36 44 Z" fill="none" stroke="#e0e7ff" strokeWidth="2" />
        <path d="M37 54 C43 46, 57 46, 63 54 C57 62, 43 62, 37 54 Z" fill="none" stroke="#c7d2fe" strokeWidth="1.8" />
        <path d="M44 36 C36 43, 36 57, 44 64 C52 57, 52 43, 44 36 Z" fill="none" stroke="#ffffff" strokeWidth="1.6" opacity="0.9" />

        {/* Inspection Needle & Spindle */}
        <line x1="20" y1="80" x2="74" y2="26" stroke="url(#logoGold)" strokeWidth="3" strokeLinecap="round" />
        <circle cx="21" cy="79" r="4.5" fill="#fbbf24" stroke={light ? "#ffffff" : "#0f172a"} strokeWidth="1.5" />
        <circle cx="21" cy="79" r="1.5" fill={light ? "#ffffff" : "#0f172a"} />

        {/* Floating Verified Check */}
        <circle cx="68" cy="30" r="3" fill="#10b981" />
      </svg>

      {showText && (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: size === 'sm' ? '15px' : size === 'lg' ? '22px' : '18px',
              fontWeight: '700',
              letterSpacing: '-0.02em',
              color: light ? '#0f172a' : '#ffffff',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span>TEX<span style={{ color: '#818cf8' }}>QMS</span></span>
            <span
              style={{
                fontSize: '10px',
                padding: '2px 6px',
                borderRadius: '4px',
                backgroundColor: light ? '#ede9fe' : 'rgba(99, 102, 241, 0.25)',
                color: light ? '#6366f1' : '#a5b4fc',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              PRO
            </span>
          </div>
          <span
            style={{
              fontSize: size === 'sm' ? '10px' : '11px',
              color: light ? '#64748b' : '#94a3b8',
              fontWeight: '500',
              lineHeight: 1.1,
            }}
          >
            Secure Textile Inspection
          </span>
        </div>
      )}
    </div>
  );
};

export default Logo;

