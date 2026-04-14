import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMinus, FiPlus, FiShoppingCart, FiHeart, FiLink, FiTruck, FiShield, FiRefreshCw, FiChevronLeft, FiChevronRight, FiX } from 'react-icons/fi';
import { productAPI, authAPI } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import StarRating from '../../components/common/StarRating';
import ProductCard from '../../components/common/ProductCard';
import toast from 'react-hot-toast';

const ProductDetailPage = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { isAuthenticated, user, updateUser } = useAuth();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [activeTab, setActiveTab] = useState('description');
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [eligibilityError, setEligibilityError] = useState('');
  const [isEditingReview, setIsEditingReview] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    productAPI.getOne(id)
      .then(res => {
        const prod = res.data.product;
        setProduct(prod);
        setRelated(res.data.related);
        
        // Auto-fill existing review if it exists
        if (user && prod) {
          const myRev = prod.reviews?.find(r => r.user?._id === user._id || r.user === user._id);
          if (myRev) setReviewForm({ rating: myRev.rating, comment: myRev.comment });
        }
      })
      .catch(() => toast.error('Product not found'))
      .finally(() => setLoading(false));
  }, [id, user]);

  const isWishlisted = user?.wishlist?.some(w => (w._id || w).toString() === product?._id?.toString());

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) return toast.error('Please login to add to wishlist');
    try {
      const res = await authAPI.toggleWishlist(product._id);
      updateUser({ ...user, wishlist: res.data.wishlist });
      toast.success(res.data.message || 'Wishlist updated');
    } catch (err) {
      toast.error('Failed to update wishlist');
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;
    const success = await addToCart({ productId: product._id, quantity: qty });
    if (success) {}
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please login to review'); return; }
    setSubmittingReview(true);
    setEligibilityError('');
    try {
      const resMsg = await productAPI.addReview(product._id, reviewForm);
      toast.success(resMsg.data.message || 'Review submitted!');
      const res = await productAPI.getOne(id);
      setProduct(res.data.product);
      setIsEditingReview(false);
    } catch (err) {
      if (err.response?.status === 403) {
        setEligibilityError(err.response.data.message);
      } else {
        toast.error(err.response?.data?.message || 'Failed to submit review');
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return (
    <div className="pt-24 page-container">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="skeleton h-96 rounded-2xl" />
        <div className="space-y-4">
          <div className="skeleton h-8 w-3/4" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-4 w-2/3" />
          <div className="skeleton h-12 w-32 rounded-full" />
        </div>
      </div>
    </div>
  );

  if (!product) return (
    <div className="pt-24 text-center py-20">
      <p className="text-gray-500">Product not found</p>
      <Link to="/shop" className="btn-primary mt-4 inline-block">Back to Shop</Link>
    </div>
  );

  const displayPrice = product.discountPrice > 0 ? product.discountPrice : product.price;

  return (
    <div className="pt-24 pb-20 min-h-screen">
      <div className="page-container">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-400 mb-8 flex items-center gap-2">
          <Link to="/" className="hover:text-rose-500">Home</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-rose-500">Shop</Link>
          <span>/</span>
          <span className="text-gray-700">{product.name}</span>
        </nav>

        {/* Main Product Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
          {/* Images */}
          <div>
            <div className="relative group rounded-2xl overflow-hidden bg-gray-50 aspect-square mb-3 cursor-zoom-in"
                 onClick={() => setLightboxOpen(true)}>
              <motion.img layoutId={`product-img-${product._id}`}
                src={product.images?.[activeImg]?.url || 'https://via.placeholder.com/500'}
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {/* Overlay number */}
              {product.images?.length > 1 && (
                <div className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-gray-700 shadow-sm pointer-events-none z-10">
                  {activeImg + 1} / {product.images.length}
                </div>
              )}
              {/* Prev Arrow */}
              {product.images?.length > 1 && (
                <button
                  onClick={(e) => { e.stopPropagation(); setActiveImg((prev) => (prev - 1 + product.images.length) % product.images.length); }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center text-gray-700 hover:bg-white shadow-sm opacity-0 group-hover:opacity-100 transition-all hover:scale-110 z-10"
                >
                  <FiChevronLeft size={20} />
                </button>
              )}
              {/* Next Arrow */}
              {product.images?.length > 1 && (
                <button
                  onClick={(e) => { e.stopPropagation(); setActiveImg((prev) => (prev + 1) % product.images.length); }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center text-gray-700 hover:bg-white shadow-sm opacity-0 group-hover:opacity-100 transition-all hover:scale-110 z-10"
                >
                  <FiChevronRight size={20} />
                </button>
              )}
            </div>
            {product.images?.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {product.images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImg(i)}
                    className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-colors ${
                      activeImg === i ? 'border-rose-400' : 'border-transparent'
                    }`}>
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="badge bg-rose-50 text-rose-600 capitalize">{product.category}</span>
              {product.skinTags?.map(t => (
                <span key={t} className="badge bg-purple-50 text-purple-600 capitalize">{t.replace('_', ' ')}</span>
              ))}
            </div>

            <h1 className="font-display text-3xl md:text-4xl font-bold text-gray-900 mb-3">{product.name}</h1>
            <div className="flex items-center gap-3 mb-4">
              <button 
                onClick={() => {
                  setActiveTab('reviews');
                  document.getElementById('product-tabs')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="hover:opacity-80 transition-opacity cursor-pointer focus:outline-none"
              >
                <StarRating rating={product.rating} numReviews={product.numReviews} size={16} />
              </button>
            </div>

            <div className="flex items-baseline gap-3 mb-6">
              <span className="font-display text-4xl font-bold text-gray-900">₹{displayPrice}</span>
              {product.discountPrice > 0 && (
                <>
                  <span className="text-xl text-gray-400 line-through">₹{product.price}</span>
                  <span className="badge bg-green-100 text-green-700">
                    {Math.round(((product.price - product.discountPrice) / product.price) * 100)}% off
                  </span>
                </>
              )}
            </div>

            <p className="text-gray-600 leading-relaxed mb-6">{product.shortDescription || product.description?.slice(0, 120)}</p>

            {/* Quantity selector */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-sm font-medium text-gray-700">Quantity:</span>
              <div className="flex items-center border border-gray-200 rounded-full overflow-hidden">
                <button onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-10 h-10 flex items-center justify-center hover:bg-rose-50 transition-colors">
                  <FiMinus size={14} />
                </button>
                <span className="w-10 text-center font-semibold">{qty}</span>
                <button onClick={() => setQty(Math.min(product.stock, qty + 1))}
                  className="w-10 h-10 flex items-center justify-center hover:bg-rose-50 transition-colors">
                  <FiPlus size={14} />
                </button>
              </div>
              <span className="text-sm text-gray-400">{product.stock} in stock</span>
            </div>

            {/* CTA Buttons */}
            <div className="flex gap-3 mb-8">
              <button onClick={handleAddToCart} disabled={product.stock === 0}
                className="btn-primary flex items-center gap-2 flex-1 justify-center">
                <FiShoppingCart size={16} /> Add to Cart
              </button>
              <button 
                onClick={handleToggleWishlist}
                className={`w-12 h-12 flex items-center justify-center rounded-full border-[1.5px] transition-all shrink-0 ${
                  isWishlisted 
                    ? 'border-rose-500 text-rose-500 bg-rose-50 shadow-sm' 
                    : 'border-gray-300 text-gray-600 hover:border-rose-400 hover:text-rose-500 hover:bg-rose-50'
                }`}
              >
                <FiHeart size={18} className={isWishlisted ? "fill-current" : ""} />
              </button>
              <button 
                onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!'); }}
                className="w-12 h-12 flex items-center justify-center rounded-full border-[1.5px] border-gray-300 text-gray-600 hover:border-rose-400 hover:text-rose-500 hover:bg-rose-50 transition-all shrink-0"
              >
                <FiLink size={18} />
              </button>
            </div>

            {/* Shipping info */}
            <div className="space-y-3 border-t border-gray-100 pt-6">
              {[
                { icon: FiTruck, text: 'Free shipping on orders above ₹499' },
                { icon: FiShield, text: '100% natural, certified ingredients' },
                { icon: FiRefreshCw, text: '7-day easy returns' },
              ].map(({ icon: Icon, text }, i) => (
                <div key={i} className="flex items-center gap-3 text-sm text-gray-600">
                  <Icon size={16} className="text-rose-400 shrink-0" />
                  {text}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div id="product-tabs" className="mb-16 scroll-mt-28">
          <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit mb-8">
            {['description', 'ingredients', 'reviews'].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`px-5 py-2.5 rounded-lg text-sm font-medium capitalize transition-colors ${
                  activeTab === tab ? 'bg-white text-rose-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}>
                {tab} {tab === 'reviews' && `(${product.numReviews})`}
              </button>
            ))}
          </div>

          {activeTab === 'description' && (
            <div className="prose max-w-none">
              <p className="text-gray-600 leading-relaxed mb-4">{product.description}</p>
              {product.benefits?.length > 0 && (
                <>
                  <h4 className="font-display font-semibold text-gray-900 mb-3">Key Benefits</h4>
                  <ul className="grid grid-cols-2 gap-2">
                    {product.benefits.map((b, i) => (
                      <li key={i} className="flex items-center gap-2 text-gray-600 text-sm">
                        <span className="w-1.5 h-1.5 bg-rose-400 rounded-full" /> {b}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {product.howToUse && (
                <div className="mt-6 bg-rose-50 rounded-xl p-5">
                  <h4 className="font-display font-semibold text-gray-900 mb-2">How to Use</h4>
                  <p className="text-gray-600 text-sm leading-relaxed">{product.howToUse}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'ingredients' && (
            <div>
              <div className="flex flex-wrap gap-2 mb-4">
                {product.ingredients?.map(ing => (
                  <span key={ing} className="badge bg-green-50 text-green-700 border border-green-200">{ing}</span>
                ))}
              </div>
              {product.essentialOils?.length > 0 && (
                <>
                  <h4 className="font-medium text-gray-700 mt-4 mb-2">Essential Oils</h4>
                  <div className="flex flex-wrap gap-2">
                    {product.essentialOils.map(oil => (
                      <span key={oil} className="badge bg-purple-50 text-purple-700 border border-purple-200">{oil}</span>
                    ))}
                  </div>
                </>
              )}
              <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Weight', value: product.netWeight || `${product.weight}g` },
                  { label: 'Shelf Life', value: product.shelfLife || 'N/A' },
                  { label: 'Skin Type', value: product.skinType?.join(', ') || 'All' },
                  { label: 'Gender', value: product.gender || 'Unisex' },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-gray-50 rounded-xl p-4">
                    <div className="text-xs text-gray-400 mb-1">{label}</div>
                    <div className="font-medium text-gray-800 capitalize text-sm">{value}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div>
              {/* Review summary */}
              <div className="flex items-center gap-8 mb-8 bg-rose-50 rounded-2xl p-6">
                <div className="text-center">
                  <div className="font-display text-5xl font-bold text-gray-900">{product.rating}</div>
                  <StarRating rating={product.rating} showCount={false} size={18} />
                  <div className="text-sm text-gray-400 mt-1">{product.numReviews} reviews</div>
                </div>
              </div>

              {/* Reviews list */}
              <div className="space-y-4 mb-8">
                {product.reviews && [...product.reviews].sort((a, b) => {
                  const aIsMe = user && (a.user?._id === user._id || a.user === user._id);
                  const bIsMe = user && (b.user?._id === user._id || b.user === user._id);
                  if (aIsMe && !bIsMe) return -1;
                  if (!aIsMe && bIsMe) return 1;
                  return new Date(b.createdAt) - new Date(a.createdAt);
                }).map((r) => (
                  <div key={r._id} className={`bg-white rounded-xl border p-5 ${user && (r.user?._id === user._id || r.user === user._id) ? 'border-rose-300 shadow-sm relative' : 'border-gray-100'}`}>
                    {user && (r.user?._id === user._id || r.user === user._id) && !isEditingReview && (
                      <button 
                        onClick={() => { setIsEditingReview(true); setTimeout(() => document.getElementById('review-form')?.scrollIntoView({ behavior: 'smooth' }), 50); }}
                        className="absolute right-5 top-5 sm:top-auto sm:bottom-5 text-sm text-rose-500 font-medium hover:underline bg-white px-2 py-1 object-right"
                        style={{ marginTop: '-4px' }}
                      >
                        Edit Review
                      </button>
                    )}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-rose-100 rounded-full flex items-center justify-center text-sm font-bold text-rose-600">
                          {r.name?.[0]}
                        </div>
                        <span className="font-medium text-gray-800 text-sm">
                          {r.name} {user && (r.user?._id === user._id || r.user === user._id) && <span className="text-xs text-rose-500 ml-1 font-semibold">(You)</span>}
                        </span>
                      </div>
                      <div className="pr-20 sm:pr-0">
                        <StarRating rating={r.rating} showCount={false} size={12} />
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm leading-relaxed">{r.comment}</p>
                    <p className="text-xs text-gray-400 mt-2">{new Date(r.createdAt).toLocaleDateString('en-IN')}</p>
                  </div>
                ))}
              </div>

              {/* Write review */}
              {isAuthenticated && (!product.reviews?.some(r => r.user?._id === user?._id || r.user === user?._id) || isEditingReview) && (
                <form id="review-form" onSubmit={handleSubmitReview} className="bg-gray-50 rounded-2xl p-6 mt-4 scroll-mt-28 relative">
                  {isEditingReview && (
                    <button type="button" onClick={() => setIsEditingReview(false)} className="absolute right-6 top-6 text-sm text-gray-500 hover:text-gray-700 font-medium">Cancel</button>
                  )}
                  <h4 className="font-display font-semibold text-gray-900 mb-4">
                    {product.reviews?.some(r => r.user?._id === user?._id || r.user === user?._id) ? 'Update your Review' : 'Write a Review'}
                  </h4>
                  {eligibilityError && (
                    <div className="mb-4 bg-amber-50 text-amber-700 p-3 rounded-lg text-sm border border-amber-200">
                      <strong>Note:</strong> {eligibilityError}
                    </div>
                  )}
                  <div className="flex gap-2 mb-4">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button key={star} type="button" onClick={() => setReviewForm(p => ({ ...p, rating: star }))}
                        className="text-2xl transition-transform hover:scale-110">
                        {star <= reviewForm.rating ? '⭐' : '☆'}
                      </button>
                    ))}
                  </div>
                  <textarea value={reviewForm.comment} onChange={e => setReviewForm(p => ({ ...p, comment: e.target.value }))}
                    placeholder="Share your experience..." rows={3} required
                    className="input-field mb-3 resize-none" />
                  <button type="submit" disabled={submittingReview} className="btn-primary">
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div>
            <h3 className="font-display text-2xl font-bold text-gray-900 mb-6">You May Also Like</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {related.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
            </div>
          </div>
        )}

        {/* Lightbox Modal */}
        <AnimatePresence>
          {lightboxOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4" onClick={() => setLightboxOpen(false)}>
              <button 
                onClick={() => setLightboxOpen(false)}
                className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors p-2 z-10 hover:bg-white/10 rounded-full"
              >
                <FiX size={32} />
              </button>
              
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} 
                className="relative w-full max-w-5xl h-full max-h-[85vh] flex items-center justify-center" onClick={e => e.stopPropagation()}>
                <img 
                  src={product.images?.[activeImg]?.url || 'https://via.placeholder.com/500'} 
                  alt={product.name}
                  className="max-w-full max-h-full object-contain"
                />
                
                {product.images?.length > 1 && (
                  <>
                    <button
                      onClick={(e) => { e.stopPropagation(); setActiveImg((prev) => (prev - 1 + product.images.length) % product.images.length); }}
                      className="absolute left-0 md:left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-colors"
                    >
                      <FiChevronLeft size={28} />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setActiveImg((prev) => (prev + 1) % product.images.length); }}
                      className="absolute right-0 md:right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white transition-colors"
                    >
                      <FiChevronRight size={28} />
                    </button>
                    
                    <div className="absolute bottom-[-40px] left-1/2 -translate-x-1/2 text-white/50 text-sm tracking-widest font-medium">
                      {activeImg + 1} / {product.images.length}
                    </div>
                  </>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
};

export default ProductDetailPage;
