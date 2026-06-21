import React from 'react';

export default function PremiumLogo({ portal, size = 'md' }) {
  // Determine color scheme based on the active portal
  let gradientColors = {
    start: '#1d4ed8', // blue
    stop: '#7c3aed',  // purple
  };

  if (portal === 'superadmin') {
    gradientColors = { start: '#2563eb', stop: '#7c3aed' }; // Sapphire Blue to Cyber Violet
  } else if (portal === 'orgadmin') {
    gradientColors = { start: '#0f766e', stop: '#14b8a6' }; // Deep Teal to Aqua Teal
  } else if (portal === 'reporter') {
    gradientColors = { start: '#d97706', stop: '#f97316' }; // Amber to Crimson Orange
  } else if (portal === 'report') {
    gradientColors = { start: '#1d4ed8', stop: '#7c3aed' }; // Royal Blue to Violet (Theme Primary/Accent)
  } else if (portal === 'track') {
    gradientColors = { start: '#0f766e', stop: '#10b981' }; // Deep Teal to Emerald (Theme Secondary)
  } else {
    gradientColors = { start: '#1d4ed8', stop: '#7c3aed' }; // Default Indigo gradient
  }

  // Draw portal-specific vector icon inside the shield
  const renderIconContent = () => {
    switch (portal) {
      case 'superadmin':
        // A premium key for platform administration
        return (
          <>
            <circle cx="18" cy="13" r="3.5" stroke="white" strokeWidth="2.2" fill="none" />
            <path
              d="M18 16.5V26.5M18 19.5H22M18 23H21"
              stroke="white"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        );
      case 'orgadmin':
        // A corporate structure / head office building
        return (
          <>
            <path
              d="M11 26V13C11 12.1716 11.6716 11.5 12.5 11.5H23.5C24.3284 11.5 25 12.1716 25 13V26"
              stroke="white"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M14 15H16M20 15H22M14 19H16M20 19H22M14 23H16M20 23H22"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </>
        );
      case 'reporter':
        // A quill/feather representing anonymous messaging and filing reports
        return (
          <>
            <path
              d="M11 25L14 24.2L23 15.2C23.8 14.4 23.8 13.1 23 12.3C22.2 11.5 20.9 11.5 20.1 12.3L11.1 21.3L11 25Z"
              stroke="white"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M18.5 14L21.5 17"
              stroke="white"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </>
        );
      case 'report':
        // A clean megaphone for filing reports / speaking up
        return (
          <path
            d="M11 16H14L19 11V25L14 20H11C9.9 20 9 19.1 9 18V18C9 16.9 9.9 16 11 16ZM22 13C23.5 14.5 23.5 17.5 22 19.5"
            stroke="white"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        );
      case 'track':
        // A clean magnifying glass looking at a report path
        return (
          <>
            <circle cx="16" cy="15" r="4.5" stroke="white" strokeWidth="2.2" fill="none" />
            <path
              d="M19.5 18.5L25 24"
              stroke="white"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </>
        );
      default:
        // A secure lock representing general security
        return (
          <>
            <rect x="12" y="16" width="12" height="9" rx="2" stroke="white" strokeWidth="2.2" />
            <path
              d="M14 16V13C14 10.7909 15.7909 9 18 9C20.2091 9 22 10.7909 22 13V16"
              stroke="white"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="18" cy="20" r="1" fill="white" />
          </>
        );
    }
  };

  const isSmall = size === 'sm';
  const dimension = isSmall ? 20 : 75;

  return (
    <div className={`relative group flex justify-center items-center ${isSmall ? 'inline-block' : 'mb-4'}`}>
      {/* Dynamic Pulse Glow */}
      {!isSmall && (
        <div 
          className="absolute rounded-full blur-2xl opacity-35 group-hover:opacity-60 transition-opacity duration-500 animate-pulse"
          style={{
            background: `linear-gradient(135deg, ${gradientColors.start} 0%, ${gradientColors.stop} 100%)`,
            width: '75px',
            height: '75px',
          }}
        />
      )}
      
      {/* SVG Shield Base */}
      <svg
        width={dimension}
        height={dimension}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`relative z-10 ${isSmall ? 'filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]' : 'filter drop-shadow-[0_6px_16px_rgba(0,0,0,0.65)] transform hover:scale-110 hover:-rotate-2 transition-all duration-300 ease-out'}`}
      >
        <defs>
          <linearGradient id={`shieldGrad-${portal}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={gradientColors.start} />
            <stop offset="100%" stopColor={gradientColors.stop} />
          </linearGradient>
          <filter id="svgGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Shield Border and Fill */}
        <path
          d="M18 3.5C23.5 3.5 28 5.5 28 5.5V15.5C28 22.5 18 29.5 18 32.5C18 29.5 8 22.5 8 15.5V5.5C8 5.5 12.5 3.5 18 3.5Z"
          fill={`url(#shieldGrad-${portal})`}
          stroke="rgba(255, 255, 255, 0.4)"
          strokeWidth="1.5"
          className="transition-all duration-500"
        />

        {/* Glass Reflection Ring */}
        <path
          d="M18 5C22.5 5 26 6.7 26 6.7V15.5C26 21 18 27 18 29.5"
          stroke="rgba(255, 255, 255, 0.18)"
          strokeWidth="1"
          strokeLinecap="round"
        />

        {/* Inner SVG Content */}
        <g filter="url(#svgGlow)">
          {renderIconContent()}
        </g>
      </svg>
    </div>
  );
}
