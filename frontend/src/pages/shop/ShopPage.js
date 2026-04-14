import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSearch, FiFilter, FiX, FiSliders } from 'react-icons/fi';
import { productAPI, settingsAPI } from '../../services/api';
import ProductCard from '../../components/common/ProductCard';
import { ProductCardSkeleton } from '../../components/common/LoadingSkeleton';
import Pagination from '../../components/common/Pagination';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Best Rated' },
  { value: 'popular', label: 'Most Popular' },
];

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [filterOpen, setFilterOpen] = useState(false);
  const [productCategories, setProductCategories] = useState([]);
  const [skinTags, setSkinTags] = useState([]);

  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    category: searchParams.get('category') || '',
    skinTag: searchParams.get('skinTag') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page')) || 1,
  });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const [res, settingsRes] = await Promise.all([
        productAPI.getAll(params),
        settingsAPI.get()
      ]);
      setProducts(res.data.products);
      setPagination(res.data.pagination);
      if (settingsRes.data.settings?.productCategories) {
        setProductCategories(settingsRes.data.settings.productCategories);
      }
      if (settingsRes.data.settings?.skinTags) {
        setSkinTags(settingsRes.data.settings.skinTags);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchProducts();
    // Sync URL params
    const params = {};
    Object.entries(filters).forEach(([k, v]) => { if (v && v !== 'newest' && v !== 1) params[k] = v; });
    setSearchParams(params);
  }, [filters]); // eslint-disable-line

  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({ keyword: '', category: '', skinTag: '', minPrice: '', maxPrice: '', sort: 'newest', page: 1 });
  };

  const activeFiltersCount = [filters.category, filters.skinTag, filters.minPrice, filters.maxPrice]
    .filter(Boolean).length;

  return (
    <div className="pt-24 pb-20 min-h-screen">
      <div className="page-container">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-4xl font-bold text-gray-900 mb-1">Our Soap Collection</h1>
          <p className="text-gray-500">
            {pagination.total ? `${pagination.total} products` : 'Explore all our handcrafted soaps'}
          </p>
        </div>

        {/* Search + Sort bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search soaps, ingredients..."
              value={filters.keyword}
              onChange={e => updateFilter('keyword', e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <select
            value={filters.sort}
            onChange={e => updateFilter('sort', e.target.value)}
            className="input-field w-full sm:w-48"
          >
            {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl border font-medium text-sm transition-colors ${
              filterOpen || activeFiltersCount > 0
                ? 'bg-rose-500 text-white border-rose-500'
                : 'bg-white text-gray-700 border-gray-200 hover:border-rose-300'
            }`}
          >
            <FiSliders size={16} />
            Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
          </button>
        </div>

        {/* Filter Panel */}
        {filterOpen && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Category */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-3 text-sm">Category</h4>
                <div className="space-y-2">
                  {productCategories.map(cat => (
                    <label key={cat} className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="category" value={cat}
                        checked={filters.category === cat}
                        onChange={() => updateFilter('category', filters.category === cat ? '' : cat)}
                        className="accent-rose-500" />
                      <span className="text-sm text-gray-600 capitalize">{cat.replace('_', ' ')}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Skin Concern */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-3 text-sm">Skin Concern</h4>
                <div className="space-y-2">
                  {skinTags.map(tag => (
                    <label key={tag} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" value={tag}
                        checked={filters.skinTag === tag}
                        onChange={() => updateFilter('skinTag', filters.skinTag === tag ? '' : tag)}
                        className="accent-rose-500" />
                      <span className="text-sm text-gray-600 capitalize">{tag.replace('_', ' ')}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-3 text-sm">Price Range (₹)</h4>
                <div className="space-y-3">
                  <input type="number" placeholder="Min price" value={filters.minPrice}
                    onChange={e => updateFilter('minPrice', e.target.value)}
                    className="input-field text-sm py-2" />
                  <input type="number" placeholder="Max price" value={filters.maxPrice}
                    onChange={e => updateFilter('maxPrice', e.target.value)}
                    className="input-field text-sm py-2" />
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {[['0', '199'], ['200', '299'], ['300', '500']].map(([min, max]) => (
                    <button key={min} onClick={() => { updateFilter('minPrice', min); updateFilter('maxPrice', max); }}
                      className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                        filters.minPrice === min ? 'bg-rose-500 text-white border-rose-500' : 'border-gray-200 hover:border-rose-300'
                      }`}>
                      ₹{min}–₹{max}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clear */}
              <div className="flex items-end">
                <button onClick={clearFilters}
                  className="flex items-center gap-2 text-sm text-gray-500 hover:text-rose-500 transition-colors">
                  <FiX size={14} /> Clear All Filters
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Active filter tags */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {filters.category && (
              <span className="badge bg-rose-50 text-rose-600 border border-rose-200 capitalize">
                {filters.category}
                <button onClick={() => updateFilter('category', '')} className="ml-2"><FiX size={10} /></button>
              </span>
            )}
            {filters.skinTag && (
              <span className="badge bg-purple-50 text-purple-600 border border-purple-200 capitalize">
                {filters.skinTag.replace('_', ' ')}
                <button onClick={() => updateFilter('skinTag', '')} className="ml-2"><FiX size={10} /></button>
              </span>
            )}
          </div>
        )}

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="font-display text-xl font-semibold text-gray-700 mb-2">No products found</h3>
            <p className="text-gray-400 mb-6">Try adjusting your filters or search terms</p>
            <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
          </div>
        )}

        <Pagination
          page={filters.page}
          pages={pagination.pages || 1}
          onPageChange={p => setFilters(prev => ({ ...prev, page: p }))}
        />
      </div>
    </div>
  );
};

export default ShopPage;
