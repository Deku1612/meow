import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiToggleLeft, FiToggleRight, FiDownload } from 'react-icons/fi';
import { productAPI, adminAPI } from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';
import toast from 'react-hot-toast';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await productAPI.getAll({ keyword: search, page, limit: 15 });
      setProducts(res.data.products);
      setPagination(res.data.pagination);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [page, search]);// eslint-disable-line

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await productAPI.delete(id);
      toast.success('Product deleted');
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleToggleAvailable = async (product) => {
    try {
      await productAPI.update(product._id, { isAvailable: !product.isAvailable });
      setProducts(prev => prev.map(p => p._id === product._id ? { ...p, isAvailable: !p.isAvailable } : p));
      toast.success(`Product ${product.isAvailable ? 'hidden' : 'shown'}`);
    } catch {
      toast.error('Update failed');
    }
  };

  const handleExport = async () => {
    try {
      const toastId = toast.loading('Generating Products report...');
      const res = await adminAPI.getProductsReport();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `products_report_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report downloaded successfully!', { id: toastId });
    } catch (err) {
      toast.error('Failed to download report');
    }
  };

  return (
    <AdminLayout title="Products">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search products..."
            className="input-field pl-10 py-2.5 text-sm"
          />
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 border border-gray-200 shadow-sm rounded-xl text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors whitespace-nowrap">
            <FiDownload size={14} className="text-gray-500" /> Export CSV
          </button>
          <Link to="/admin/products/new" className="btn-primary flex items-center gap-2 text-sm py-2.5">
            <FiPlus size={15} /> Add Product
          </Link>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Product', 'Category', 'Price', 'Stock', 'Rating', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(7)].map((__, j) => (
                      <td key={j} className="px-5 py-4"><div className="skeleton h-4 rounded w-24" /></td>
                    ))}
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-gray-400">No products found</td></tr>
              ) : (
                products.map((product, i) => (
                  <motion.tr key={product._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-rose-50 flex-shrink-0">
                          {product.images?.[0]?.url
                            ? <img src={product.images[0].url} alt={product.name} className="w-full h-full object-cover" />
                            : <span className="w-full h-full flex items-center justify-center text-lg">🧼</span>
                          }
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-gray-900 text-sm truncate max-w-[200px]">{product.name}</div>
                          {product.isFeatured && <span className="text-xs text-amber-500">⭐ Featured</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="badge bg-gray-100 text-gray-600 capitalize text-xs">{product.category}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="text-sm font-semibold text-gray-900">₹{product.discountPrice > 0 ? product.discountPrice : product.price}</div>
                      {product.discountPrice > 0 && <div className="text-xs text-gray-400 line-through">₹{product.price}</div>}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-sm font-medium ${product.stock <= 5 ? 'text-red-500' : 'text-gray-700'}`}>
                        {product.stock} {product.stock <= 5 && product.stock > 0 ? '⚠️' : product.stock === 0 ? '❌' : ''}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <Link to={`/admin/reviews?search=${encodeURIComponent(product.name)}`} title={`View all reviews for ${product.name}`} className="text-sm text-gray-700 hover:text-amber-500 hover:underline transition-colors inline-block font-medium">
                        ⭐ {product.rating} <span className="text-gray-400">({product.numReviews})</span>
                      </Link>
                    </td>
                    <td className="px-5 py-4">
                      <button onClick={() => handleToggleAvailable(product)}
                        className={`flex items-center gap-1.5 text-xs font-medium rounded-full px-2.5 py-1 transition-colors ${
                          product.isAvailable ? 'bg-green-50 text-green-600 hover:bg-green-100' : 'bg-red-50 text-red-500 hover:bg-red-100'
                        }`}>
                        {product.isAvailable ? <><FiToggleRight size={14} /> Active</> : <><FiToggleLeft size={14} /> Hidden</>}
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Link to={`/admin/products/${product._id}/edit`}
                          className="w-8 h-8 rounded-lg bg-blue-50 text-blue-500 hover:bg-blue-100 flex items-center justify-center transition-colors">
                          <FiEdit2 size={13} />
                        </Link>
                        <button onClick={() => handleDelete(product._id, product.name)}
                          className="w-8 h-8 rounded-lg bg-red-50 text-red-400 hover:bg-red-100 flex items-center justify-center transition-colors">
                          <FiTrash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
            <span className="text-sm text-gray-400">
              Page {pagination.page} of {pagination.pages} · {pagination.total} products
            </span>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-40 hover:border-rose-300 transition-colors">
                Prev
              </button>
              <button disabled={page === pagination.pages} onClick={() => setPage(p => p + 1)}
                className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-40 hover:border-rose-300 transition-colors">
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminProducts;
