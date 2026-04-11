import React from 'react';

export default function LoadingSpinner({ fullScreen = true }) {
  if (fullScreen) return (
    <div className="fixed inset-0 flex items-center justify-center bg-cream-50 z-50">
      <div className="text-center">
        <div className="text-5xl mb-4 animate-float">🧼</div>
        <div className="w-8 h-8 border-3 border-rose-300 border-t-rose-500 rounded-full animate-spin mx-auto" style={{borderWidth:'3px'}}></div>
        <p className="mt-3 text-rose-400 font-sans text-sm">Loading...</p>
      </div>
    </div>
  );
  return (
    <div className="flex items-center justify-center py-12">
      <div className="w-8 h-8 rounded-full animate-spin" style={{border:'3px solid #fda4af', borderTopColor:'#c47b7b'}}></div>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
      <div className="skeleton h-56 w-full" />
      <div className="p-4 space-y-3">
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
        <div className="skeleton h-4 w-1/3 rounded" />
      </div>
    </div>
  );
}
