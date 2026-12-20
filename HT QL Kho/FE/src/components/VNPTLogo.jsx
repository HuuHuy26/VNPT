import React from 'react';

/**
 * VNPT Corporate Brand Logo (Dynamic Orbital Telecom Wave + VNPT Wordmark)
 * Supports `variant="dark"` (for light backgrounds) and `variant="light"` (for dark Sapphire/Navy backgrounds)
 */
export default function VNPTLogo({
  className = 'h-10 w-auto',
  variant = 'dark',
  showSubtitle = true,
}) {
  const isLight = variant === 'light';

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-auto shrink-0 drop-shadow-xs"
      >
        <defs>
          <linearGradient id="vnptEmblemBg" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isLight ? '#00AEEF' : '#004C99'} />
            <stop offset="55%" stopColor="#0066CC" />
            <stop offset="100%" stopColor="#00C6FF" />
          </linearGradient>
          <linearGradient id="vnptSwoosh" x1="12" y1="48" x2="52" y2="14" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#vnptEmblemBg)" />
        <circle cx="32" cy="32" r="20" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="2" />
        <ellipse
          cx="32"
          cy="32"
          rx="22"
          ry="10"
          transform="rotate(-28 32 32)"
          stroke="url(#vnptSwoosh)"
          strokeWidth="3.2"
        />
        <path
          d="M15 37C19.5 23.5 31.5 16 47.5 18.5C38.5 23.5 30.5 33 27.5 47C21 46 16.8 42.3 15 37Z"
          fill="url(#vnptSwoosh)"
        />
        <circle cx="47.5" cy="18.5" r="3.6" fill="#FFFFFF" />
      </svg>

      <div className="flex flex-col justify-center leading-none">
        <div className="flex items-center gap-1.5">
          <span
            className={`font-display font-black tracking-tight text-2xl ${
              isLight ? 'text-white' : 'text-[#0052A5]'
            }`}
          >
            VNPT
          </span>
          <span
            className={`text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded-md tracking-wider ${
              isLight
                ? 'bg-[#00AEEF]/25 text-cyan-200 border border-cyan-300/30'
                : 'bg-[#0066CC]/10 text-[#0066CC] border border-[#0066CC]/20'
            }`}
          >
            ERP
          </span>
        </div>
        {showSubtitle && (
          <span
            className={`text-[9.5px] font-bold uppercase tracking-[0.14em] mt-0.5 ${
              isLight ? 'text-cyan-200/85' : 'text-slate-500'
            }`}
          >
            Real Life · Digital Hub
          </span>
        )}
      </div>
    </div>
  );
}
