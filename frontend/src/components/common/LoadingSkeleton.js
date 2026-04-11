// LoadingSkeleton.js
import React from 'react';

export const ProductCardSkeleton = () => (
  <div className="card overflow-hidden">
    <div className="skeleton h-56 w-full rounded-t-2xl rounded-b-none" />
    <div className="p-4 space-y-2">
      <div className="skeleton h-4 w-3/4" />
      <div className="skeleton h-3 w-full" />
      <div className="skeleton h-3 w-1/2" />
      <div className="flex justify-between mt-3">
        <div className="skeleton h-5 w-20" />
        <div className="skeleton h-8 w-24 rounded-full" />
      </div>
    </div>
  </div>
);

export const PageSkeleton = () => (
  <div className="space-y-4 p-6">
    <div className="skeleton h-8 w-1/3" />
    <div className="skeleton h-4 w-2/3" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
      {[...Array(6)].map((_, i) => <ProductCardSkeleton key={i} />)}
    </div>
  </div>
);
