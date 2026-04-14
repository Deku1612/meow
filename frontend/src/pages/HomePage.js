import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiStar, FiShield, FiPackage, FiHeart } from 'react-icons/fi';
import { productAPI, settingsAPI } from '../services/api';
import ProductCard from '../components/common/ProductCard';
import { ProductCardSkeleton } from '../components/common/LoadingSkeleton';

const CATEGORIES = [
  { id: 'herbal', label: 'Herbal', emoji: '🌿', color: 'from-green-100 to-emerald-50', border: 'border-green-200' },
  { id: 'luxury', label: 'Luxury', emoji: '✨', color: 'from-amber-100 to-yellow-50', border: 'border-amber-200' },
  { id: 'medicated', label: 'Medicated', emoji: '🏥', color: 'from-blue-100 to-sky-50', border: 'border-blue-200' },
  { id: 'organic', label: 'Organic', emoji: '🌱', color: 'from-lime-100 to-green-50', border: 'border-lime-200' },
  { id: 'kids', label: 'For Kids', emoji: '🐣', color: 'from-pink-100 to-rose-50', border: 'border-pink-200' },
  { id: 'handmade', label: 'Handmade', emoji: '🤲', color: 'from-purple-100 to-violet-50', border: 'border-purple-200' },
];

const FEATURES = [
  { icon: '🌿', title: '100% Natural', desc: 'No harsh chemicals. Only pure, plant-based ingredients.' },
  { icon: '🤲', title: 'Handcrafted', desc: 'Each bar is carefully made by hand with love and precision.' },
  { icon: '🐰', title: 'Cruelty Free', desc: 'Never tested on animals. Certified vegan-friendly.' },
  { icon: '♻️', title: 'Eco Packaging', desc: 'Sustainable, biodegradable packaging that loves the planet.' },
];

const TESTIMONIALS = [
  { name: 'Priya Sharma', city: 'Ahmedabad', rating: 5, text: 'The Rose Glow soap transformed my dry skin! My face feels so soft and radiant. I\'ve tried many soaps but this is truly exceptional.' },
  { name: 'Rohan Mehta', city: 'Surat', rating: 5, text: 'The Neem & Charcoal bar cleared my acne in just two weeks. Highly recommend for anyone struggling with oily skin.' },
  { name: 'Ananya Patel', city: 'Mumbai', rating: 5, text: 'I built a custom soap for my daughter\'s sensitive skin. The builder is so fun and the result is absolutely wonderful!' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }),
};

const HomePage = () => {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [testimonials, setTestimonials] = useState(TESTIMONIALS);
  const [heroStats, setHeroStats] = useState({ customers: '500+', recipes: '30+', rating: '4.9★' });
  const [categories, setCategories] = useState(CATEGORIES);
  const [heroImages, setHeroImages] = useState({
    img1: 'https://images.unsplash.com/photo-1583248369069-9d91f1640fe6?w=300',
    img2: 'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?w=300',
    img3: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=300',
    img4: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=300'
  });

  useEffect(() => {
    productAPI.getAll({ sort: 'bestselling', limit: 4 })
      .then(res => setFeatured(res.data.products))
      .catch(() => { })
      .finally(() => setLoading(false));

    productAPI.getFeaturedReviews()
      .then(res => {
        if (res.data.reviews && res.data.reviews.length > 0) {
          setTestimonials(res.data.reviews.map(r => ({
            name: r.userName,
            city: 'Verified Buyer',
            rating: r.rating,
            text: r.comment
          })));
        }
      })
      .catch(() => { });

    settingsAPI.get()
      .then(res => {
        if (res.data.settings?.heroStats) {
          setHeroStats(res.data.settings.heroStats);
        }
        if (res.data.settings?.heroImages) {
          setHeroImages(res.data.settings.heroImages);
        }
        if (res.data.settings?.categories && res.data.settings.categories.length > 0) {
          setCategories(res.data.settings.categories);
        }
      })
      .catch(() => { });
  }, []);

  return (
    <div className="pt-16 overflow-hidden">
      {/* HERO */}
      <section className="min-h-[92vh] bubbles-bg flex items-center relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute top-20 right-10 w-72 h-72 bg-rose-200/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-5 w-56 h-56 bg-purple-200/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-40 left-1/2 w-40 h-40 bg-amber-200/20 rounded-full blur-2xl pointer-events-none" />

        <div className="page-container relative z-10 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left copy */}
            <motion.div initial="hidden" animate="visible" variants={fadeUp}>
              <motion.span custom={0} variants={fadeUp} className="inline-flex items-center gap-2 bg-rose-50 text-rose-600 border border-rose-200 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
                <span className="w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
                Premium Handcrafted Soaps
              </motion.span>

              <motion.h1 custom={1} variants={fadeUp} className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 leading-tight mb-6">
                Pure Nature,{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-pink-400">
                  Pure You
                </span>
              </motion.h1>

              <motion.p custom={2} variants={fadeUp} className="text-gray-500 text-lg leading-relaxed mb-8 max-w-lg">
                Discover handcrafted soaps made with the finest natural ingredients. Customise your own or explore our curated collections — your skin deserves the best.
              </motion.p>

              <motion.div custom={3} variants={fadeUp} className="flex flex-wrap gap-4">
                <Link to="/shop" className="btn-primary flex items-center gap-2 text-base">
                  Shop Now <FiArrowRight size={16} />
                </Link>
                <Link to="/custom-builder" className="btn-secondary flex items-center gap-2 text-base">
                  ✨ Build Custom Soap
                </Link>
              </motion.div>

              <motion.div custom={4} variants={fadeUp} className="flex items-center gap-6 mt-10">
                <div className="text-center">
                  <div className="font-display font-bold text-2xl text-gray-900">{heroStats.customers}</div>
                  <div className="text-xs text-gray-400">Happy Customers</div>
                </div>
                <div className="w-px h-10 bg-gray-200" />
                <div className="text-center">
                  <div className="font-display font-bold text-2xl text-gray-900">{heroStats.recipes}</div>
                  <div className="text-xs text-gray-400">Unique Recipes</div>
                </div>
                <div className="w-px h-10 bg-gray-200" />
                <div className="text-center">
                  <div className="font-display font-bold text-2xl text-gray-900">{heroStats.rating}</div>
                  <div className="text-xs text-gray-400">Average Rating</div>
                </div>
              </motion.div>
            </motion.div>

            {/* Right - floating soap images */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="relative hidden lg:flex items-center justify-center"
            >
              <div className="relative w-[420px] h-[420px]">
                <motion.div animate={{ y: [0, -15, 0] }} transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
                  className="absolute top-0 left-0 w-52 h-52 rounded-3xl overflow-hidden shadow-2xl shadow-rose-200">
                  <img src={heroImages.img1} alt="Hero soap 1" className="w-full h-full object-cover" />
                </motion.div>
                <motion.div animate={{ y: [0, 12, 0] }} transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut', delay: 0.5 }}
                  className="absolute top-0 right-0 w-44 h-44 rounded-3xl overflow-hidden shadow-xl shadow-pink-100">
                  <img src={heroImages.img2} alt="Hero soap 2" className="w-full h-full object-cover" />
                </motion.div>
                <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut', delay: 1 }}
                  className="absolute bottom-0 left-8 w-48 h-48 rounded-3xl overflow-hidden shadow-xl shadow-amber-100">
                  <img src={heroImages.img3} alt="Hero soap 3" className="w-full h-full object-cover" />
                </motion.div>
                <motion.div animate={{ y: [0, 14, 0] }} transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut', delay: 0.8 }}
                  className="absolute bottom-4 right-0 w-44 h-44 rounded-3xl overflow-hidden shadow-xl">
                  <img src={heroImages.img4} alt="Hero soap 4" className="w-full h-full object-cover" />
                </motion.div>
                {/* Center badge */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-white rounded-full shadow-xl flex flex-col items-center justify-center z-10 overflow-hidden">
                  {(heroImages.badgeEmoji && (heroImages.badgeEmoji.includes('/') || heroImages.badgeEmoji.includes('http'))) ? (
                    <img src={heroImages.badgeEmoji} alt="Center Badge" className="w-10 h-10 object-contain mb-0.5" />
                  ) : (
                    <span className="text-2xl">{heroImages.badgeEmoji || '🧼'}</span>
                  )}
                  <span className="text-[10px] font-bold text-rose-500 mt-0.5 tracking-wider leading-none">{heroImages.badgeText || 'PURE'}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FEATURES STRIP */}
      <section className="bg-rose-500 py-10">
        <div className="page-container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}
                className="text-center text-white">
                <div className="text-3xl mb-2">{f.icon}</div>
                <div className="font-display font-semibold text-lg">{f.title}</div>
                <p className="text-rose-100 text-xs mt-1 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="py-20 page-container">
        <div className="text-center mb-12">
          <h2 className="section-title">Shop by Category</h2>
          <p className="section-subtitle">Find the perfect soap for your skin's unique needs</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat, i) => (
            <motion.div key={cat.id || i} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.07 }} viewport={{ once: true }}>
              <Link to={`/shop?category=${cat.id}`}
                className="flex flex-col items-center gap-3 p-5 rounded-2xl hover:shadow-md transition-all hover:-translate-y-1 group"
                style={{ backgroundColor: cat.bgColor, border: `1px solid ${cat.borderColor || 'transparent'}` }}>
                <span className="text-3xl group-hover:scale-110 transition-transform">{cat.emoji}</span>
                <span className="text-sm font-semibold text-gray-700">{cat.label}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="py-20 bg-cream-50">
        <div className="page-container">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="section-title">Bestsellers</h2>
              <p className="text-gray-500">Loved by hundreds of happy customers</p>
            </div>
            <Link to="/shop" className="text-rose-500 font-medium flex items-center gap-1 hover:gap-2 transition-all">
              View All <FiArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loading
              ? [...Array(4)].map((_, i) => <ProductCardSkeleton key={i} />)
              : featured.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)
            }
          </div>
        </div>
      </section>

      {/* CUSTOM BUILDER CTA */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-rose-900 via-rose-800 to-pink-900" />
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Ccircle cx='30' cy='30' r='10'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }} />
        <div className="page-container relative z-10 text-center text-white">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <span className="inline-block bg-white/10 backdrop-blur-sm border border-white/20 text-sm px-4 py-1.5 rounded-full mb-6">✨ New Feature</span>
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-5">Design Your Dream Soap</h2>
            <p className="text-rose-200 text-lg max-w-xl mx-auto mb-8 leading-relaxed">
              Choose your base, ingredients, essential oils, color, shape, and even gift wrap — create a soap that's uniquely yours in minutes.
            </p>
            <Link to="/custom-builder" className="inline-flex items-center gap-2 bg-white text-rose-600 font-bold px-8 py-3.5 rounded-full hover:bg-rose-50 transition-colors shadow-xl">
              Start Building <FiArrowRight />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* SKIN QUIZ BANNER */}
      <section className="py-20 page-container">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
          className="bg-gradient-to-r from-purple-50 to-rose-50 border border-rose-100 rounded-3xl p-10 md:p-16 text-center">
          <div className="text-5xl mb-5">🔬</div>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-gray-900 mb-4">Not Sure What You Need?</h2>
          <p className="text-gray-500 max-w-xl mx-auto mb-8">
            Take our quick skin quiz and get personalised soap recommendations based on your skin type, concerns, and more.
          </p>
          <Link to="/skin-quiz" className="btn-primary inline-flex items-center gap-2">
            Take the Skin Quiz <FiArrowRight />
          </Link>
        </motion.div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-20 bg-gray-950 text-white">
        <div className="page-container">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-3">What Our Customers Say</h2>
            <p className="text-gray-400">Real stories from real people who love our soaps</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}
                className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(t.rating)].map((_, j) => <FiStar key={j} size={14} fill="#f59e0b" stroke="none" />)}
                </div>
                <p className="text-gray-300 text-sm leading-relaxed mb-6 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-rose-500 rounded-full flex items-center justify-center font-bold text-white">
                    {t.name[0]}
                  </div>
                  <div>
                    <div className="font-semibold text-white text-sm">{t.name}</div>
                    <div className="text-gray-500 text-xs">{t.city}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
