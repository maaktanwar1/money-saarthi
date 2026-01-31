import React from 'react';

const MoneySaarthiLogo = ({ size = 'md', showText = true, variant = 'default' }) => {
  const sizes = {
    xs: { box: 'w-7 h-7', text: 'text-sm', gap: 'gap-2' },
    sm: { box: 'w-9 h-9', text: 'text-base', gap: 'gap-2.5' },
    md: { box: 'w-12 h-12', text: 'text-xl', gap: 'gap-3' },
    lg: { box: 'w-16 h-16', text: 'text-2xl', gap: 'gap-3' },
    xl: { box: 'w-20 h-20', text: 'text-3xl', gap: 'gap-4' }
  };

  const currentSize = sizes[size] || sizes.md;

  // Compact variant for navbar
  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-2.5 group">
        {/* Logo with glow effect */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-500/40 to-fuchsia-500/40 rounded-xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className={`${currentSize.box} relative rounded-xl overflow-hidden bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-1.5 border border-white/10 group-hover:border-violet-500/30 transition-all duration-300`}>
            <img 
              src="/ms-logo-cropped.png" 
              alt="Money Saarthi"
              className="w-full h-full object-contain transform group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        </div>
        
        {showText && (
          <div className="flex flex-col">
            <span className="text-[15px] font-bold tracking-tight bg-gradient-to-r from-white via-white to-zinc-300 bg-clip-text text-transparent leading-none">
              Money
            </span>
            <span className="text-[15px] font-bold tracking-tight bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent leading-none">
              Saarthi
            </span>
          </div>
        )}
      </div>
    );
  }

  // Inline variant for tight spaces
  // Inline variant for mobile header
  if (variant === 'inline') {
    return (
      <div className="flex items-center gap-2 group">
        <div className="w-8 h-8 relative rounded-lg overflow-hidden bg-gradient-to-br from-violet-500/20 to-purple-600/20 p-1">
          <img 
            src="/ms-logo-cropped.png" 
            alt="Money Saarthi"
            className="w-full h-full object-contain"
          />
        </div>
        {showText && (
          <div className="flex flex-col leading-none">
            <span className="text-[13px] font-bold text-white">Money</span>
            <span className="text-[13px] font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">Saarthi</span>
          </div>
        )}
      </div>
    );
  }

  // Default variant - full display
  return (
    <div className={`flex items-center ${currentSize.gap} group`}>
      {/* Logo Image with premium glow */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-500/30 to-fuchsia-500/30 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className={`${currentSize.box} relative rounded-xl overflow-hidden`}>
          <img 
            src="/ms-logo-cropped.png" 
            alt="Money Saarthi Logo"
            className="w-full h-full object-contain transform group-hover:scale-105 transition-transform duration-300"
            style={{ filter: 'drop-shadow(0 4px 12px rgba(139, 92, 246, 0.3))' }}
          />
        </div>
      </div>
      
      {showText && (
        <div className="flex flex-col">
          <h1 className={`${currentSize.text} font-black leading-none tracking-tight`}>
            <span className="bg-gradient-to-r from-white via-white to-zinc-200 bg-clip-text text-transparent">
              Money
            </span>
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent ml-1.5">
              Saarthi
            </span>
          </h1>
          {(size === 'lg' || size === 'xl') && (
            <p className="text-xs text-zinc-500 font-medium tracking-wider mt-0.5">
              Your Wealth Guide • <span className="text-violet-400/80">धन सारथी</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default MoneySaarthiLogo;
