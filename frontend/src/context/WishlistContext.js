import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user, isAuthenticated, updateUser } = useAuth();
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    if (user?.wishlist) setWishlist(user.wishlist.map(i => i._id || i));
  }, [user]);

  const toggle = async (productId) => {
    if (!isAuthenticated) { toast.error('Please login first'); return; }
    try {
      const { data } = await authAPI.toggleWishlist(productId);
      setWishlist(data.wishlist);
      if (updateUser && user) {
        updateUser({ ...user, wishlist: data.wishlist });
      }
      toast.success(data.message || 'Wishlist updated');
    } catch { toast.error('Wishlist update failed'); }
  };

  const isInWishlist = (id) => wishlist.includes(id);

  return (
    <WishlistContext.Provider value={{ wishlist, toggle, isInWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
