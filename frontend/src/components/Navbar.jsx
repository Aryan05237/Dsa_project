import React from 'react';

export default function Navbar({ onEstimateClick }) {
  return (
    <header className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50 bg-slate-950/90 backdrop-blur-xl border-b border-white/10">
      <div className="px-4 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div
          className="flex items-center space-x-2.5 cursor-pointer select-none"
          onClick={onEstimateClick}
        >
          <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/20 flex flex-col justify-center items-center gap-1 p-1.5">
            <span className="w-4 h-0.5 bg-white rounded-full"></span>
            <span className="w-2.5 h-0.5 bg-white/80 rounded-full self-start ml-0.5"></span>
            <span className="w-4 h-0.5 bg-white rounded-full"></span>
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white font-sans block leading-none">
              Estoria
            </span>
            <span className="text-[10px] font-medium text-white/65 tracking-wider uppercase block mt-0.5">
              Goa Residences
            </span>
          </div>
        </div>

        {/* Right Action */}
        <button
          type="button"
          onClick={onEstimateClick}
          className="text-xs font-bold text-slate-950 bg-white hover:bg-slate-100 px-4 py-2 rounded-xl shadow-md transition-all active:scale-95 cursor-pointer"
        >
          New Estimate
        </button>
      </div>
    </header>
  );
}
