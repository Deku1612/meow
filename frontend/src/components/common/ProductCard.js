import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

const StarRating = ({ rating }) => (
  <div className="flex items-center gap-0.5">
    {[1,2,3,4,5].map(s => (
      <svg key={s} className={`w-3.5 h-3.5 ${s <= Math.round(rating) ? 'text-amber-400' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ))}
    <span className="text-xs text-gray-400 ml-1">({rating})</span>
  </div>
);

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { toggle, isInWishlist } = useWishlist();
  const inWish = isInWishlist(product._id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart({ productId: product._id, quantity: 1 });
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    toggle(product._id);
  };

  const price = product.discountPrice > 0 ? product.discountPrice : product.price;
  const savings = product.discountPrice > 0 ? product.price - product.discountPrice : 0;

  return (
    <Link to={`/shop/${product._id}`} className="product-card block bg-white rounded-2xl overflow-hidden shadow-sm border border-rose-50 group">
      <div className="relative overflow-hidden bg-rose-50 h-52">
        <img
          src={product.images?.[0]?.url || 'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?w=400'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?w=400'; }}
        />
        {savings > 0 && (
          <span className="absolute top-2 left-2 bg-rose-400 text-white text-xs font-bold px-2 py-1 rounded-full">
            Save ₹{savings}
          </span>
        )}
        <button onClick={handleWishlist} className={`absolute top-2 right-2 p-2 rounded-full shadow-sm transition-all ${inWish ? 'bg-rose-400 text-white' : 'bg-white text-rose-400 hover:bg-rose-50'}`}>
          <svg className="w-4 h-4" fill={inWish ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <span className="text-red-400 font-semibold text-sm bg-white px-3 py-1 rounded-full border border-red-200">Out of Stock</span>
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex flex-wrap gap-1 mb-2">
          {product.skinTags?.slice(0,2).map(tag => (
            <span key={tag} className="text-xs bg-rose-50 text-rose-400 px-2 py-0.5 rounded-full capitalize">{tag.replace('_',' ')}</span>
          ))}
        </div>
        <h3 className="font-serif text-gray-800 font-semibold text-base mb-1 line-clamp-1">{product.name}</h3>
        <p className="text-xs text-gray-400 mb-2 line-clamp-2">{product.shortDescription || product.description}</p>
        {product.numReviews > 0 && <StarRating rating={product.rating} />}
        <div className="flex items-center justify-between mt-3">
          <div>
            <span className="text-lg font-bold text-rose-600">₹{price}</span>
            {savings > 0 && <span className="text-xs text-gray-400 line-through ml-1">₹{product.price}</span>}
          </div>
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="bg-rose-400 hover:bg-rose-500 disabled:opacity-40 text-white text-xs font-medium px-4 py-2 rounded-full transition-all active:scale-95"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </Link>
  );
}
