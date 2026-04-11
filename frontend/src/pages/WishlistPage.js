import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiHeart } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { authAPI, productAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/common/ProductCard';
import { ProductCardSkeleton } from '../components/common/LoadingSkeleton';

const WishlistPage = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.wishlist?.length) { 
      setProducts([]); 
      setLoading(false); 
      return; 
    }
    // Handle both populated objects and ID strings
    Promise.all(user.wishlist.map(item => productAPI.getOne(item._id || item).then(r => r.data.product).catch(() => null)))
      .then(prods => setProducts(prods.filter(Boolean)))
      .finally(() => setLoading(false));
  }, [user?.wishlist]);

  return (
    <div className="pt-24 pb-20 min-h-screen bg-gray-50">
      <div className="page-container">
        <h1 className="font-display text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
          <FiHeart className="text-rose-500" /> My Wishlist
        </h1>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">💔</div>
            <h3 className="font-display text-xl font-bold text-gray-700 mb-2">Your wishlist is empty</h3>
            <p className="text-gray-400 mb-6">Save your favourite soaps here for later</p>
            <Link to="/shop" className="btn-primary inline-block">Browse Products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
          </div>
        )}
      </div>
    </div>
  );
};

export default WishlistPage;
