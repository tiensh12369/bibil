import React from 'react';

interface CampfireGlowProps {
  size?: 'sm' | 'md' | 'lg';
  intensity?: number; // 0..10 (trust / logs)
}

export const CampfireGlow: React.FC<CampfireGlowProps> = ({ size = 'md', intensity = 3 }) => {
  const dim = size === 'sm' ? 'w-10 h-10' : size === 'lg' ? 'w-20 h-20' : 'w-14 h-14';
  const glowScale = Math.min(1.25, 0.9 + intensity * 0.04);

  return (
    <div className={`relative inline-flex items-center justify-center ${dim}`}>
      <div
        className="absolute inset-0 rounded-full bg-[#F59E0B]/25 blur-xl animate-pulse"
        style={{ transform: `scale(${glowScale})` }}
      />
      <svg viewBox="0 0 64 64" className="relative z-10 w-full h-full drop-shadow-sm">
        {/* 장작 */}
        <path
          d="M16 50 L48 42"
          stroke="#8C5A3C"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M16 42 L48 50"
          stroke="#6F452B"
          strokeWidth="5"
          strokeLinecap="round"
        />
        {/* 바깥 불꽃 */}
        <path
          d="M32 10 C40 20 46 27 46 36 C46 44 40 49 32 49 C24 49 18 44 18 36 C18 29 22 24 26 19 C26 24 29 26 31 26 C29 20 30 14 32 10 Z"
          fill="#D97736"
          className="campfire-flame"
        />
        {/* 안쪽 따뜻한 불꽃 */}
        <path
          d="M32 24 C36 29 39 33 39 38 C39 42.5 36 46 32 46 C28 46 25 42.5 25 38 C25 34 28 29 32 24 Z"
          fill="#FBBF24"
          className="campfire-inner"
        />
      </svg>
    </div>
  );
};
