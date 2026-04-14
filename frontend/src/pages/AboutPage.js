import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { settingsAPI } from '../services/api';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }),
};

export default function AboutPage() {
  const [aboutUs, setAboutUs] = useState({
    heroTitle: 'The heart behind Khushi',
    heroSubtitle: 'Crafting pure, botanical magic for your skin using time-honored traditions, artisan techniques, and zero compromise.',
    philosophyP1: 'At Khushi Enterprise, we believe that skincare should be an act of self-care and respect — for your body and for the earth. What goes on your skin goes into your body, which is why everything we make is formulated strictly with nature\'s purest ingredients.',
    philosophyP2: 'We never use harsh commercial detergents, synthetic fragrances, or artificial hardening agents. Instead, our soaps are rich in natural glycerin, creating a creamy, dense lather that cleanses without stripping away natural moisture.',
    artisanText: 'Every single bar of soap is crafted by hand in small, meticulous batches. We believe that true luxury lies in the details. From sourcing ethical, organic oils to waiting patiently through the curing process, our traditional methodology ensures that every soap bar offers peak performance, gentle cleansing, and exquisite aromas.',
  });

  useEffect(() => {
    settingsAPI.get()
      .then(res => {
        if (res.data.settings?.aboutUs) {
          setAboutUs(res.data.settings.aboutUs);
        }
      })
      .catch(() => { });
  }, []);

  return (
    <div className="pt-24 pb-16 min-h-screen bubbles-bg relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-rose-200/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-amber-200/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="text-center mb-16"
        >
          <span className="inline-block bg-white/50 backdrop-blur-sm border border-rose-100 text-rose-600 text-sm font-medium px-4 py-1.5 rounded-full mb-4">
            Our Story
          </span>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
            {aboutUs.heroTitle}
          </h1>
          <p className="text-lg md:text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed">
            {aboutUs.heroSubtitle}
          </p>
        </motion.div>

        {/* Content sections */}
        <div className="space-y-16">
          <motion.section custom={1} initial="hidden" animate="visible" variants={fadeUp} className="bg-white/60 backdrop-blur-md border border-white p-8 md:p-12 rounded-3xl shadow-sm">
            <h2 className="font-display text-3xl font-bold text-gray-900 mb-4">Our Philosophy</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              {aboutUs.philosophyP1}
            </p>
            <p className="text-gray-600 leading-relaxed">
              {aboutUs.philosophyP2}
            </p>
          </motion.section>

          <motion.section custom={2} initial="hidden" animate="visible" variants={fadeUp} className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="order-2 md:order-1 relative h-80 rounded-3xl overflow-hidden shadow-lg border border-white/50">
              <img src="https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800" alt="Making artisan soap" className="w-full h-full object-cover" />
            </div>
            <div className="order-1 md:order-2 px-4 md:px-8">
              <h2 className="font-display text-3xl font-bold text-gray-900 mb-4">The Artisan Approach</h2>
              <p className="text-gray-600 leading-relaxed">
                {aboutUs.artisanText}
              </p>
            </div>
          </motion.section>

          <motion.section custom={3} initial="hidden" animate="visible" variants={fadeUp} className="bg-gradient-to-br from-rose-50 to-pink-50 border border-rose-100 p-8 md:p-12 rounded-3xl shadow-sm text-center">
            <h2 className="font-display text-3xl font-bold text-gray-900 mb-6">Our Promise</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <div className="text-4xl mb-3">🌿</div>
                <h3 className="font-bold text-gray-900 mb-2">100% Natural</h3>
                <p className="text-sm text-gray-500">Pure botanical extracts and essential oils.</p>
              </div>
              <div>
                <div className="text-4xl mb-3">🐰</div>
                <h3 className="font-bold text-gray-900 mb-2">Cruelty-Free</h3>
                <p className="text-sm text-gray-500">We love animals. Always tested on ourselves.</p>
              </div>
              <div>
                <div className="text-4xl mb-3">♻️</div>
                <h3 className="font-bold text-gray-900 mb-2">Eco-Conscious</h3>
                <p className="text-sm text-gray-500">Sustainable ingredients and biodegradable packaging.</p>
              </div>
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  );
}
