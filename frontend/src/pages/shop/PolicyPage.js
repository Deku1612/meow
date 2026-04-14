import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { settingsAPI } from '../../services/api';
import DOMPurify from 'dompurify';

const PolicyPage = () => {
  const [policies, setPolicies] = useState({ termsAndConditions: '', privacyPolicy: '', returnPolicy: '' });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('terms');

  useEffect(() => {
    window.scrollTo(0, 0);
    settingsAPI.get()
      .then(res => {
        if (res.data.settings?.policies) {
          setPolicies(res.data.settings.policies);
        }
      })
      .catch(err => console.error('Failed to load policies', err))
      .finally(() => setLoading(false));
  }, []);

  const tabs = [
    { id: 'terms', label: 'Terms of Service', content: policies.termsAndConditions },
    { id: 'privacy', label: 'Privacy Policy', content: policies.privacyPolicy },
    { id: 'return', label: 'Return & Refund', content: policies.returnPolicy },
  ];

  if (loading) {
    return (
      <div className="pt-32 pb-20 min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-rose-300 border-t-rose-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 min-h-screen bg-gray-50">
      <div className="page-container max-w-4xl">
        <div className="text-center mb-10">
          <h1 className="font-display text-4xl md:text-5xl font-bold text-gray-900 mb-4">Legal & Policies</h1>
          <p className="text-gray-500 max-w-xl mx-auto">
            Please read these policies carefully before using our platform or purchasing any products.
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-sm overflow-hidden flex flex-col md:flex-row">
          {/* Sidebar Tabs */}
          <div className="w-full md:w-64 bg-rose-50/50 p-4 border-b md:border-b-0 md:border-r border-rose-100 flex flex-row md:flex-col gap-2 overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`text-left px-5 py-3 rounded-xl font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-rose-500 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-rose-100/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div className="flex-1 p-8 md:p-10 min-h-[60vh]">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <h2 className="font-display text-2xl font-bold text-gray-800 mb-6">
                {tabs.find(t => t.id === activeTab)?.label}
              </h2>
              
              {tabs.find(t => t.id === activeTab)?.content ? (
                <div 
                  className="prose prose-rose max-w-none text-gray-600 policy-content" 
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(tabs.find(t => t.id === activeTab)?.content) }} 
                />
              ) : (
                <div className="text-gray-400 italic py-10">
                  This policy has not been updated yet.
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PolicyPage;
