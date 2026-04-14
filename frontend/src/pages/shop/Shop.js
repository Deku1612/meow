import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productAPI, settingsAPI } from '../../services/api';
import ProductCard from '../../components/common/ProductCard';
import { SkeletonCard } from '../../components/common/LoadingSpinner';
const SORT_OPTIONS = [
  {value:'newest',label:'Newest First'},
  {value:'price_asc',label:'Price: Low to High'},
  {value:'price_desc',label:'Price: High to Low'},
  {value:'rating',label:'Top Rated'},
];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState({ productCategories: [], skinTags: [] });
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    category: searchParams.get('category') || 'all',
    skinTag: searchParams.get('skinTag') || 'all',
    sort: 'newest',
    page: 1,
  });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, limit: 12 };
      if (params.category === 'all') delete params.category;
      if (params.skinTag === 'all') delete params.skinTag;
      const [res, settingsRes] = await Promise.all([
        productAPI.getAll(params),
        settingsAPI.get()
      ]);
      setProducts(res.data.products);
      setPagination(res.data.pagination);
      if (settingsRes.data.settings) {
        setConfig({
          productCategories: settingsRes.data.settings.productCategories || [],
          skinTags: settingsRes.data.settings.skinTags || []
        });
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const setFilter = (key, val) => setFilters(prev => ({ ...prev, [key]: val, page: 1 }));

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="py-10">
          <h1 className="font-serif text-4xl font-semibold text-stone-700 mb-2">Our Soap Collection</h1>
          <p className="text-stone-400">{pagination.total || 0} products available</p>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          <input
            type="text"
            placeholder="Search soaps, ingredients..."
            value={filters.keyword}
            onChange={e => setFilter('keyword', e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-2xl border border-rose-200 bg-white focus:outline-none focus:ring-2 focus:ring-rose-300"
          />
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside className="lg:w-56 shrink-0 space-y-6">
            <div>
              <h3 className="font-semibold text-stone-600 mb-3 text-sm uppercase tracking-wider">Category</h3>
              <div className="flex flex-wrap lg:flex-col gap-2">
                <button onClick={() => setFilter('category', 'all')}
                  className={`text-sm px-3 py-2 rounded-xl text-left capitalize transition-all ${filters.category === 'all' ? 'bg-rose-400 text-white' : 'bg-white hover:bg-rose-50 text-stone-600 border border-rose-100'}`}>
                  All Products
                </button>
                {config.productCategories.map(cat => (
                  <button key={cat} onClick={() => setFilter('category', cat)}
                    className={`text-sm px-3 py-2 rounded-xl text-left capitalize transition-all ${filters.category === cat ? 'bg-rose-400 text-white' : 'bg-white hover:bg-rose-50 text-stone-600 border border-rose-100'}`}>
                    {cat.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-stone-600 mb-3 text-sm uppercase tracking-wider">Skin Concern</h3>
              <div className="flex flex-wrap lg:flex-col gap-2">
                <button onClick={() => setFilter('skinTag', 'all')}
                  className={`text-sm px-3 py-2 rounded-xl text-left capitalize transition-all ${filters.skinTag === 'all' ? 'bg-rose-400 text-white' : 'bg-white hover:bg-rose-50 text-stone-600 border border-rose-100'}`}>
                  All Concerns
                </button>
                {config.skinTags.map(tag => (
                  <button key={tag} onClick={() => setFilter('skinTag', tag)}
                    className={`text-sm px-3 py-2 rounded-xl text-left capitalize transition-all ${filters.skinTag === tag ? 'bg-rose-400 text-white' : 'bg-white hover:bg-rose-50 text-stone-600 border border-rose-100'}`}>
                    {tag.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Products */}
          <div className="flex-1">
            {/* Sort */}
            <div className="flex justify-end mb-4">
              <select value={filters.sort} onChange={e => setFilter('sort', e.target.value)}
                className="text-sm border border-rose-200 rounded-xl px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-rose-300">
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array(6).fill(0).map((_,i) => <SkeletonCard key={i} />)}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-5xl mb-4">🔍</div>
                <h3 className="font-serif text-xl text-stone-600 mb-2">No products found</h3>
                <p className="text-stone-400">Try adjusting your filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
            )}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex justify-center gap-2 mt-10">
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setFilters(prev => ({ ...prev, page: p }))}
                    className={`w-10 h-10 rounded-full text-sm font-medium transition-all ${filters.page === p ? 'bg-rose-400 text-white' : 'bg-white border border-rose-200 text-stone-600 hover:bg-rose-50'}`}>
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
