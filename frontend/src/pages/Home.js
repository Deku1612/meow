import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productAPI } from '../services/api';
import ProductCard from '../components/common/ProductCard';
import { SkeletonCard } from '../components/common/LoadingSpinner';

const HeroSection = () => (
  <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-rose-50 via-amber-50 to-pink-50">
    {/* Decorative circles */}
    <div className="absolute top-20 right-10 w-64 h-64 bg-rose-100 rounded-full opacity-60 blur-3xl" />
    <div className="absolute bottom-20 left-10 w-80 h-80 bg-amber-100 rounded-full opacity-50 blur-3xl" />
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-100 rounded-full opacity-30 blur-3xl" />

    <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-12 items-center pt-20">
      <div className="animate-slide-up">
        <span className="inline-flex items-center gap-2 bg-rose-100 text-rose-600 text-sm font-medium px-4 py-2 rounded-full mb-6">
          <span className="w-2 h-2 bg-rose-400 rounded-full animate-pulse" /> 100% Natural & Handcrafted
        </span>
        <h1 className="font-serif text-5xl md:text-6xl font-semibold text-stone-800 leading-tight mb-6">
          Soap Made<br />
          <span className="text-rose-400 italic">For Your Skin</span>
        </h1>
        <p className="text-stone-500 text-lg leading-relaxed mb-8 max-w-md">
          Discover handcrafted soaps made with nature's finest ingredients — or build your own perfect bar, tailored to your skin's needs.
        </p>
        <div className="flex flex-wrap gap-4">
          <Link to="/shop" className="bg-rose-400 hover:bg-rose-500 text-white font-medium px-8 py-4 rounded-full transition-all hover:shadow-lg hover:shadow-rose-200 active:scale-95">
            Shop Now →
          </Link>
          <Link to="/build" className="bg-white border-2 border-rose-200 hover:border-rose-400 text-rose-600 font-medium px-8 py-4 rounded-full transition-all">
            Build Custom Soap ✨
          </Link>
        </div>
        <div className="flex gap-8 mt-10">
          {[['500+','Happy Customers'],['50+','Products'],['100%','Natural']].map(([n,l]) => (
            <div key={l}>
              <div className="font-serif text-2xl font-bold text-rose-500">{n}</div>
              <div className="text-xs text-stone-400">{l}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="relative flex justify-center">
        <div className="relative w-72 h-72 md:w-96 md:h-96">
          <div className="absolute inset-0 bg-rose-200 rounded-full animate-float opacity-50" style={{animationDelay:'0s'}} />
          <div className="absolute inset-4 bg-rose-100 rounded-full" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-8xl animate-float" style={{animationDelay:'0.5s'}}>🧼</span>
          </div>
          {[['🌹','top-4 left-8'],['🌿','top-8 right-4'],['✨','bottom-8 left-4'],['🌸','bottom-4 right-8']].map(([emoji, pos]) => (
            <div key={emoji} className={`absolute ${pos} bg-white w-12 h-12 rounded-full flex items-center justify-center shadow-md animate-float`} style={{animationDelay:`${Math.random()*2}s`}}>
              <span className="text-xl">{emoji}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

const FeatureCard = ({ icon, title, desc }) => (
  <div className="text-center p-6 bg-white rounded-2xl shadow-sm border border-rose-50 hover:shadow-md transition-shadow">
    <div className="text-4xl mb-4">{icon}</div>
    <h3 className="font-serif text-lg font-semibold text-stone-700 mb-2">{title}</h3>
    <p className="text-stone-400 text-sm leading-relaxed">{desc}</p>
  </div>
);

const SkinQuizCTA = () => (
  <section className="py-20 bg-gradient-to-r from-rose-400 to-pink-400">
    <div className="max-w-4xl mx-auto px-4 text-center text-white">
      <div className="text-5xl mb-6">🔬</div>
      <h2 className="font-serif text-4xl font-semibold mb-4">Not sure what suits you?</h2>
      <p className="text-rose-100 text-lg mb-8 max-w-xl mx-auto">Take our 60-second skin quiz and get personalized soap recommendations based on your skin type, concerns, and lifestyle.</p>
      <Link to="/recommend" className="bg-white text-rose-500 font-semibold px-10 py-4 rounded-full hover:shadow-xl transition-all hover:-translate-y-1 inline-block">
        Take the Skin Quiz →
      </Link>
    </div>
  </section>
);

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productAPI.getAll({ featured: true, limit: 4 })
      .then(({ data }) => setFeatured(data.products))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="animate-fade-in">
      <HeroSection />

      {/* Features */}
      <section className="py-20 bg-cream-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-serif text-4xl font-semibold text-stone-700 mb-3">Why Choose Khushi?</h2>
            <p className="text-stone-400">Everything we do, we do with care</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard icon="🌿" title="100% Natural" desc="Only pure, plant-based ingredients — no parabens, sulfates, or synthetic chemicals." />
            <FeatureCard icon="🤲" title="Handcrafted" desc="Every bar is made by hand in small batches to ensure quality and freshness." />
            <FeatureCard icon="🎨" title="Build Your Own" desc="Choose your base, ingredients, oils, color, and shape — completely customized." />
            <FeatureCard icon="🌸" title="Skin-Specific" desc="Get recommendations based on your skin type, concerns, age, and more." />
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="font-serif text-4xl font-semibold text-stone-700">Featured Soaps</h2>
              <p className="text-stone-400 mt-1">Our most-loved handcrafted bars</p>
            </div>
            <Link to="/shop" className="text-rose-500 hover:text-rose-600 font-medium text-sm transition-colors">View all →</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loading
              ? Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
              : featured.map(p => <ProductCard key={p._id} product={p} />)
            }
          </div>
        </div>
      </section>

      {/* Custom Builder CTA */}
      <section className="py-20 bg-gradient-to-br from-rose-50 to-amber-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-5xl mb-6 block animate-float">🎨</span>
              <h2 className="font-serif text-4xl font-semibold text-stone-700 mb-4">Design Your Perfect Soap</h2>
              <p className="text-stone-500 leading-relaxed mb-6">From base to color, every ingredient matters. Our interactive builder lets you craft a soap that's uniquely yours — with real-time pricing and live preview.</p>
              <ul className="space-y-3 mb-8">
                {['Choose your soap base','Add skin-loving ingredients','Pick essential oils & fragrance','Select color and shape','Add gift packaging'].map(step => (
                  <li key={step} className="flex items-center gap-3 text-stone-600 text-sm">
                    <span className="w-6 h-6 bg-rose-100 text-rose-500 rounded-full flex items-center justify-center text-xs font-bold">✓</span>
                    {step}
                  </li>
                ))}
              </ul>
              <Link to="/build" className="bg-rose-400 hover:bg-rose-500 text-white font-medium px-8 py-4 rounded-full transition-all hover:shadow-lg hover:shadow-rose-200 inline-flex items-center gap-2 active:scale-95">
                Start Building ✨
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {['🧴 Shea Butter Base','🌿 Tea Tree Oil','🌸 Lavender Oil','🎨 Custom Colors'].map(item => (
                <div key={item} className="bg-white p-5 rounded-2xl shadow-sm text-center hover:shadow-md transition-shadow">
                  <div className="text-2xl mb-2">{item.split(' ')[0]}</div>
                  <div className="text-sm text-stone-500 font-medium">{item.split(' ').slice(1).join(' ')}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <SkinQuizCTA />

      {/* Categories */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-serif text-4xl font-semibold text-stone-700 mb-3">Shop by Category</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              {cat:'luxury', icon:'👑', label:'Luxury'},
              {cat:'herbal', icon:'🌿', label:'Herbal'},
              {cat:'organic', icon:'🌱', label:'Organic'},
              {cat:'medicated', icon:'💊', label:'Medicated'},
              {cat:'kids', icon:'🧒', label:'Kids'},
              {cat:'handmade', icon:'🤲', label:'Handmade'},
            ].map(({cat,icon,label}) => (
              <Link key={cat} to={`/shop?category=${cat}`} className="group bg-rose-50 hover:bg-rose-100 text-center py-6 rounded-2xl transition-all hover:-translate-y-1">
                <div className="text-3xl mb-2 group-hover:animate-float">{icon}</div>
                <div className="text-sm font-medium text-rose-700">{label}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-rose-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-4xl font-semibold text-stone-700 text-center mb-12">What Our Customers Say</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name:'Priya S.', city:'Mumbai', text:'The Lavender Calm soap is absolutely divine! My sensitive skin has never felt better.', stars:5 },
              { name:'Rahul M.', city:'Bangalore', text:'Built my own custom soap for my wife — she loved it! The builder is so fun and easy to use.', stars:5 },
              { name:'Ananya K.', city:'Delhi', text:'The skin quiz recommended the Charcoal Detox Bar for my acne. My skin cleared up in 2 weeks!', stars:5 },
            ].map(({ name, city, text, stars }) => (
              <div key={name} className="bg-white p-6 rounded-2xl shadow-sm">
                <div className="flex text-amber-400 mb-3">{'★'.repeat(stars)}</div>
                <p className="text-stone-500 text-sm leading-relaxed mb-4 italic">"{text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-rose-200 rounded-full flex items-center justify-center font-bold text-rose-600">{name[0]}</div>
                  <div>
                    <div className="font-medium text-stone-700 text-sm">{name}</div>
                    <div className="text-xs text-stone-400">{city}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
