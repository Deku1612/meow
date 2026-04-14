import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiTrash2, FiStar, FiSearch } from 'react-icons/fi';
import { productAPI } from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';
import toast from 'react-hot-toast';
import { Link, useLocation } from 'react-router-dom';

const AdminReviews = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialSearch = searchParams.get('search') || '';

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(initialSearch);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await productAPI.getAllReviews();
      setReviews(res.data.reviews || []);
    } catch (err) {
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleDelete = async (productId, reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    try {
      await productAPI.deleteReview(productId, reviewId);
      setReviews(prev => prev.filter(r => r.reviewId !== reviewId));
      toast.success('Review deleted successfully');
    } catch (err) {
      toast.error('Failed to delete review');
    }
  };

  const handleToggleFeature = async (productId, reviewId) => {
    try {
      const res = await productAPI.toggleFeaturedReview(productId, reviewId);
      setReviews(prev => prev.map(r => 
        r.reviewId === reviewId ? { ...r, isFeatured: res.data.isFeatured } : r
      ));
      toast.success(res.data.message);
    } catch (err) {
      toast.error('Failed to update feature status');
    }
  };

  const filteredReviews = reviews.filter(r => 
    r.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.comment?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout title="Product Reviews">
      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
          <input 
            value={searchTerm} 
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search by product, user, or comment..." 
            className="input-field pl-10 py-2.5 text-sm" 
          />
        </div>
        <span className="text-sm text-gray-400">{filteredReviews.length} reviews</span>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['User', 'Product', 'Rating', 'Comment', 'Date', 'Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(6)].map((__, j) => <td key={j} className="px-5 py-4"><div className="skeleton h-4 rounded w-24" /></td>)}
                  </tr>
                ))
              ) : filteredReviews.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400">No reviews found</td></tr>
              ) : (
                filteredReviews.map((r, i) => (
                  <motion.tr 
                    key={r.reviewId}
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    transition={{ delay: i * 0.03 }}
                    className="hover:bg-gray-50/50 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <div className="font-medium text-gray-900 text-sm">{r.userName}</div>
                    </td>
                    <td className="px-5 py-4">
                      <Link to={`/shop/${r.product}`} className="text-sm text-rose-500 hover:underline">{r.productName}</Link>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1 text-amber-500">
                        <FiStar size={14} className="fill-current" />
                        <span className="font-medium text-gray-900 text-sm">{r.rating}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600 max-w-xs truncate" title={r.comment}>
                      {r.comment}
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-400">
                      {new Date(r.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleToggleFeature(r.product, r.reviewId)}
                          title={r.isFeatured ? "Remove from Highlights" : "Feature on Homepage"}
                          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${r.isFeatured ? 'bg-amber-50 text-amber-500 hover:bg-amber-100' : 'bg-gray-50 text-gray-400 hover:bg-gray-100 hover:text-amber-500'}`}
                        >
                          <FiStar size={14} className={r.isFeatured ? "fill-current" : ""} />
                        </button>
                        <button 
                          onClick={() => handleDelete(r.product, r.reviewId)}
                          title="Delete Review"
                          className="w-8 h-8 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 flex items-center justify-center transition-colors"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminReviews;
