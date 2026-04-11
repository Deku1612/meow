import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiArrowRight, FiRefreshCw } from 'react-icons/fi';
import { recommendationAPI } from '../../services/api';
import ProductCard from '../../components/common/ProductCard';
import { ProductCardSkeleton } from '../../components/common/LoadingSkeleton';

const RecommendationPage = () => {
  const [options, setOptions] = useState(null);
  const [form, setForm] = useState({ condition: '', skinType: '', ageGroup: '', gender: '' });
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [quizStep, setQuizStep] = useState(0); // 0=condition, 1=skinType, 2=ageGroup, 3=gender

  useEffect(() => {
    recommendationAPI.getOptions().then(res => setOptions(res.data.options));
  }, []);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await recommendationAPI.get(form);
      setResults(res.data.recommendations);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setForm({ condition: '', skinType: '', ageGroup: '', gender: '' });
    setResults(null);
    setQuizStep(0);
  };

  const steps = [
    {
      key: 'condition',
      title: 'What\'s your main skin concern?',
      subtitle: 'We\'ll find the perfect soap for your needs',
      options: options?.conditions,
      renderOption: (opt) => (
        <button key={opt.id} onClick={() => { setForm(p => ({ ...p, condition: opt.id })); setQuizStep(1); }}
          className={`flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all hover:shadow-md hover:-translate-y-1 ${
            form.condition === opt.id ? 'border-rose-400 bg-rose-50' : 'border-gray-100 hover:border-rose-200'
          }`}>
          <span className="text-3xl">{opt.emoji}</span>
          <span className="font-semibold text-gray-800 text-sm">{opt.label}</span>
          <span className="text-xs text-gray-400 text-center leading-tight">{opt.description}</span>
        </button>
      ),
    },
    {
      key: 'skinType',
      title: 'What\'s your skin type?',
      subtitle: 'This helps us narrow down the best formulas',
      options: options?.skinTypes,
      renderOption: (opt) => (
        <button key={opt.id} onClick={() => { setForm(p => ({ ...p, skinType: opt.id })); setQuizStep(2); }}
          className={`p-5 rounded-2xl border-2 text-center font-semibold transition-all hover:shadow-md ${
            form.skinType === opt.id ? 'border-rose-400 bg-rose-50 text-rose-600' : 'border-gray-100 hover:border-rose-200 text-gray-700'
          }`}>
          {opt.label}
        </button>
      ),
    },
    {
      key: 'ageGroup',
      title: 'Which age group are you in?',
      subtitle: 'Skin needs change with age',
      options: options?.ageGroups,
      renderOption: (opt) => (
        <button key={opt.id} onClick={() => { setForm(p => ({ ...p, ageGroup: opt.id })); setQuizStep(3); }}
          className={`p-5 rounded-2xl border-2 text-center font-semibold transition-all hover:shadow-md ${
            form.ageGroup === opt.id ? 'border-rose-400 bg-rose-50 text-rose-600' : 'border-gray-100 hover:border-rose-200 text-gray-700'
          }`}>
          {opt.label}
        </button>
      ),
    },
    {
      key: 'gender',
      title: 'Your gender preference?',
      subtitle: 'Some formulas are tailored for specific needs',
      options: options?.genders,
      renderOption: (opt) => (
        <button key={opt.id} onClick={() => { setForm(p => ({ ...p, gender: opt.id })); handleSubmit(); }}
          className={`p-5 rounded-2xl border-2 text-center font-semibold transition-all hover:shadow-md ${
            form.gender === opt.id ? 'border-rose-400 bg-rose-50 text-rose-600' : 'border-gray-100 hover:border-rose-200 text-gray-700'
          }`}>
          {opt.label}
        </button>
      ),
    },
  ];

  const currentStep = steps[quizStep];

  return (
    <div className="pt-24 pb-20 min-h-screen bg-gradient-to-br from-rose-50 via-white to-purple-50">
      <div className="page-container max-w-4xl">
        {!results ? (
          <>
            {/* Hero */}
            <div className="text-center mb-12">
              <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-6xl mb-4">🔬</motion.div>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-gray-900 mb-3">Skin Quiz</h1>
              <p className="text-gray-500 text-lg">Answer a few quick questions for personalised soap recommendations</p>
            </div>

            {/* Progress bar */}
            <div className="flex gap-2 mb-10">
              {steps.map((_, i) => (
                <div key={i} className={`flex-1 h-1.5 rounded-full transition-all duration-500 ${i < quizStep ? 'bg-rose-500' : i === quizStep ? 'bg-rose-300' : 'bg-gray-200'}`} />
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={quizStep} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                <div className="text-center mb-8">
                  <h2 className="font-display text-2xl md:text-3xl font-bold text-gray-900 mb-2">{currentStep?.title}</h2>
                  <p className="text-gray-400">{currentStep?.subtitle}</p>
                </div>

                {!options ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-28 rounded-2xl" />)}
                  </div>
                ) : (
                  <div className={`grid gap-4 ${quizStep === 0 ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-2 md:grid-cols-3'}`}>
                    {currentStep?.options?.map(opt => currentStep.renderOption(opt))}
                  </div>
                )}

                {quizStep > 0 && (
                  <button onClick={() => setQuizStep(quizStep - 1)} className="mt-6 text-sm text-gray-400 hover:text-rose-500 flex items-center gap-1 mx-auto">
                    ← Back
                  </button>
                )}
              </motion.div>
            </AnimatePresence>
          </>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {/* Results header */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="font-display text-3xl font-bold text-gray-900">Your Recommendations</h2>
                <p className="text-gray-500 mt-1">
                  Personalised for <span className="text-rose-500 font-medium capitalize">{form.condition?.replace('_', ' ')}</span> ·{' '}
                  <span className="capitalize">{form.skinType} skin</span>
                </p>
              </div>
              <button onClick={reset} className="btn-outline flex items-center gap-2 text-sm">
                <FiRefreshCw size={14} /> Retake Quiz
              </button>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => <ProductCardSkeleton key={i} />)}
              </div>
            ) : results.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-5xl mb-4">😔</div>
                <h3 className="font-display text-xl font-bold text-gray-800 mb-2">No matches found</h3>
                <p className="text-gray-400 mb-6">We're expanding our range. Try different selections!</p>
                <button onClick={reset} className="btn-primary">Try Again</button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {results.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
                </div>
                <div className="text-center mt-10">
                  <p className="text-gray-400 mb-4">Didn't find exactly what you need?</p>
                  <a href="/custom-builder" className="btn-primary inline-flex items-center gap-2">
                    Build a Custom Soap <FiArrowRight size={14} />
                  </a>
                </div>
              </>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default RecommendationPage;
