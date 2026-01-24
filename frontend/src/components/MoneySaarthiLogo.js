import React from 'react';

const MoneySaarthiLogo = ({ size = 'md', showText = true }) => {
  const sizes = {
    sm: { box: 'w-12 h-12', text: 'text-lg' },
    md: { box: 'w-16 h-16', text: 'text-2xl' },
    lg: { box: 'w-20 h-20', text: 'text-3xl' },
    xl: { box: 'w-28 h-28', text: 'text-4xl' }
  };

  const currentSize = sizes[size];

  return (
    <div className="flex items-center gap-3">
      {/* Logo Image */}
      <div className={`${currentSize.box} relative group cursor-pointer`}>
        <img 
          src="/ms-logo-cropped.png" 
          alt="Money Saarthi Logo"
          className="w-full h-full object-contain transform group-hover:scale-110 transition-transform duration-300"
          style={{ filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.4))' }}
        />
      </div>
      
      {showText && (
        <div>
          <h1 className={`${currentSize.text} font-black leading-tight`}>
            <span 
              className="inline-block"
              style={{
                background: 'linear-gradient(180deg, #FFE082 0%, #FFCA28 30%, #FF9800 55%, #E65100 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(2px 2px 3px rgba(0,0,0,0.3))'
              }}
            >
              Money Saarthi
            </span>
          </h1>
          {size === 'xl' && (
            <p className="text-sm text-gray-400 font-medium tracking-wide">
              Your Wealth Guide • <span className="text-amber-500">धन सारथी</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default MoneySaarthiLogo;
