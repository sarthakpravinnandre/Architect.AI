'use client'

import React from 'react'

interface ArchitectLogoProps {
  size?: 'sm' | 'md' | 'lg'
  showText?: boolean
  className?: string
}

export function ArchitectLogo({
  size = 'md',
  showText = true,
  className = '',
}: ArchitectLogoProps) {
  const iconSizes = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  }

  const textSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-lg',
  }

  const badgeSizes = {
    sm: 'text-[9px] px-1 py-0.2',
    md: 'text-[10px] px-1.5 py-0.5',
    lg: 'text-xs px-2 py-0.5',
  }

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* Precision Geometric Architectural Logo Mark */}
      <div
        className={`${iconSizes[size]} relative flex items-center justify-center rounded-xl bg-gradient-to-br from-[#00d9ff]/20 via-[#0e1726] to-[#00ff88]/20 border border-[#00d9ff]/50 shadow-lg shadow-[#00d9ff]/15 flex-shrink-0 group`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-[72%] h-[72%] transition-transform duration-300 group-hover:scale-105"
        >
          {/* Isometric Drafting Base Grid & Compass Chevron */}
          <path
            d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z"
            stroke="#00d9ff"
            strokeWidth="1.8"
            strokeLinejoin="round"
            className="opacity-90"
          />
          {/* Central Structural Beam & Cantilever Axis */}
          <path
            d="M16 3V29M4 9.5L28 22.5M4 22.5L28 9.5"
            stroke="#00d9ff"
            strokeWidth="1.2"
            strokeOpacity="0.45"
          />
          {/* Floating Neon Prismatic Node */}
          <polygon
            points="16,9 22,12.5 22,19.5 16,23 10,19.5 10,12.5"
            fill="url(#logoGlow)"
            stroke="#00ff88"
            strokeWidth="1.4"
          />
          <defs>
            <linearGradient id="logoGlow" x1="10" y1="9" x2="22" y2="23" gradientUnits="userSpaceOnUse">
              <stop stopColor="#00d9ff" stopOpacity="0.8" />
              <stop offset="1" stopColor="#00ff88" stopOpacity="0.7" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Brand Typography with .AI badge */}
      {showText && (
        <div className="flex items-center gap-1.5 leading-none">
          <span className={`${textSizes[size]} font-extrabold tracking-[0.18em] text-white font-sans`}>
            ARCHITECT
          </span>
          <span
            className={`${badgeSizes[size]} font-mono font-black rounded-md bg-gradient-to-r from-primary to-accent text-background uppercase tracking-wider shadow-sm`}
          >
            .AI
          </span>
        </div>
      )}
    </div>
  )
}
