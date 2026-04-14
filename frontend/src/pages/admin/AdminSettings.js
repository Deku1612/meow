import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import { settingsAPI, uploadAPI } from '../../services/api';
import { FiUploadCloud, FiX, FiEdit2, FiPlus, FiFileText } from 'react-icons/fi';
import toast from 'react-hot-toast';
import ImageCropperModal from '../../components/admin/ImageCropperModal';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const AdminSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [modalOpen, setModalOpen] = useState(null);
  const [branding, setBranding] = useState({
    nameMain: 'Khushi',
    nameSub: 'ENTERPRISE',
    logoEmoji: '🧼',
    logoImage: ''
  });
  const [heroStats, setHeroStats] = useState({
    customers: '500+',
    recipes: '30+',
    rating: '4.9★'
  });
  const [heroImages, setHeroImages] = useState({
    img1: 'https://images.unsplash.com/photo-1583248369069-9d91f1640fe6?w=300',
    img2: 'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?w=300',
    img3: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=300',
    img4: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=300'
  });
  const [categories, setCategories] = useState([
    { id: 'herbal', label: 'Herbal', emoji: '🌿', bgColor: '#dcfce7', borderColor: '#bbf7d0' },
    { id: 'luxury', label: 'Luxury', emoji: '✨', bgColor: '#fef3c7', borderColor: '#fde68a' },
    { id: 'medicated', label: 'Medicated', emoji: '🏥', bgColor: '#e0f2fe', borderColor: '#bae6fd' },
    { id: 'organic', label: 'Organic', emoji: '🌱', bgColor: '#ecfccb', borderColor: '#d9f99d' },
    { id: 'kids', label: 'For Kids', emoji: '🐣', bgColor: '#fce7f3', borderColor: '#fbcfe8' },
    { id: 'handmade', label: 'Handmade', emoji: '🤲', bgColor: '#f3e8ff', borderColor: '#e9d5ff' },
  ]);
  const [skinTags, setSkinTags] = useState(['acne', 'dry_skin', 'oily_skin', 'sensitive', 'anti_aging', 'brightening', 'moisturizing', 'exfoliating', 'normal']);
  const [skinTypes, setSkinTypes] = useState(['dry', 'oily', 'combination', 'sensitive', 'normal', 'all']);
  const [ageGroups, setAgeGroups] = useState(['kids', 'teens', 'adults', 'seniors', 'all']);
  const [genders, setGenders] = useState(['unisex', 'female', 'male']);
  const [productCategories, setProductCategories] = useState(['herbal', 'luxury', 'medicated', 'organic', 'kids', 'handmade']);
  const [builderSteps, setBuilderSteps] = useState([
    { id: 1, title: 'Choose Base', emoji: '🧴' },
    { id: 2, title: 'Add Ingredients', emoji: '🌿' },
    { id: 3, title: 'Essential Oils', emoji: '💧' },
    { id: 4, title: 'Pick Color', emoji: '🎨' },
    { id: 5, title: 'Choose Shape', emoji: '🔷' },
    { id: 6, title: 'Gift Option', emoji: '🎁' },
  ]);
  const [policies, setPolicies] = useState({
    termsAndConditions: 'Default Terms and Conditions. Please update these in the admin panel.',
    privacyPolicy: 'Default Privacy Policy. Please update these in the admin panel.',
    returnPolicy: 'Default Return Policy. Please update these in the admin panel.',
  });
  const [newTagInput, setNewTagInput] = useState({ skinTags: '', skinTypes: '', ageGroups: '', genders: '', productCategories: '' });
  const [showInput, setShowInput] = useState({ skinTags: false, skinTypes: false, ageGroups: false, genders: false, productCategories: false });
  const [cropConfig, setCropConfig] = useState(null);

  const handleAddTag = (key) => {
    const val = newTagInput[key].trim().replace(/\s+/g, '_').toLowerCase();
    if (!val) {
      setNewTagInput(p => ({ ...p, [key]: '' }));
      setShowInput(p => ({ ...p, [key]: false }));
      return;
    }

    // Check which piece of state it is and update it locally before saving
    if (key === 'skinTags' && !skinTags.includes(val)) setSkinTags([...skinTags, val]);
    if (key === 'skinTypes' && !skinTypes.includes(val)) setSkinTypes([...skinTypes, val]);
    if (key === 'ageGroups' && !ageGroups.includes(val)) setAgeGroups([...ageGroups, val]);
    if (key === 'genders' && !genders.includes(val)) setGenders([...genders, val]);
    if (key === 'productCategories' && !productCategories.includes(val)) setProductCategories([...productCategories, val]);

    setNewTagInput(p => ({ ...p, [key]: '' }));
    setShowInput(p => ({ ...p, [key]: false }));
  };

  const handleRemoveTag = (key, tagVal) => {
    if (key === 'skinTags') setSkinTags(skinTags.filter(t => t !== tagVal));
    if (key === 'skinTypes') setSkinTypes(skinTypes.filter(t => t !== tagVal));
    if (key === 'ageGroups') setAgeGroups(ageGroups.filter(t => t !== tagVal));
    if (key === 'genders') setGenders(genders.filter(t => t !== tagVal));
    if (key === 'productCategories') setProductCategories(productCategories.filter(t => t !== tagVal));
  };

  const [aboutUs, setAboutUs] = useState({
    heroTitle: 'The heart behind Khushi',
    heroSubtitle: 'Crafting pure, botanical magic for your skin using time-honored traditions, artisan techniques, and zero compromise.',
    philosophyP1: 'At Khushi Enterprise, we believe that skincare should be an act of self-care and respect — for your body and for the earth. What goes on your skin goes into your body, which is why everything we make is formulated strictly with nature\'s purest ingredients.',
    philosophyP2: 'We never use harsh commercial detergents, synthetic fragrances, or artificial hardening agents. Instead, our soaps are rich in natural glycerin, creating a creamy, dense lather that cleanses without stripping away natural moisture.',
    artisanText: 'Every single bar of soap is crafted by hand in small, meticulous batches. We believe that true luxury lies in the details. From sourcing ethical, organic oils to waiting patiently through the curing process, our traditional methodology ensures that every soap bar offers peak performance, gentle cleansing, and exquisite aromas.',
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await settingsAPI.get();
      if (res.data.settings?.heroStats) {
        setHeroStats(res.data.settings.heroStats);
      }
      if (res.data.settings?.aboutUs) {
        setAboutUs(res.data.settings.aboutUs);
      }
      if (res.data.settings?.heroImages) {
        setHeroImages(res.data.settings.heroImages);
      }
      if (res.data.settings?.branding) {
        setBranding(res.data.settings.branding);
      }
      if (res.data.settings?.categories && res.data.settings.categories.length > 0) {
        setCategories(res.data.settings.categories);
      }
      if (res.data.settings?.skinTags) setSkinTags(res.data.settings.skinTags);
      if (res.data.settings?.skinTypes) setSkinTypes(res.data.settings.skinTypes);
      if (res.data.settings?.ageGroups) setAgeGroups(res.data.settings.ageGroups);
      if (res.data.settings?.genders) setGenders(res.data.settings.genders);
      if (res.data.settings?.productCategories) setProductCategories(res.data.settings.productCategories);
      if (res.data.settings?.builderSteps && res.data.settings.builderSteps.length > 0) {
        const defaultSteps = [
          { id: 1, title: 'Choose Base', emoji: '🧴' },
          { id: 2, title: 'Add Ingredients', emoji: '🌿' },
          { id: 3, title: 'Essential Oils', emoji: '💧' },
          { id: 4, title: 'Pick Color', emoji: '🎨' },
          { id: 5, title: 'Choose Shape', emoji: '🔷' },
          { id: 6, title: 'Gift Option', emoji: '🎁' },
        ];
        const merged = defaultSteps.map(ds => {
          const found = res.data.settings.builderSteps.find(s => s.id === ds.id);
          return found ? { ...ds, title: found.title, emoji: found.emoji } : ds;
        });
        setBuilderSteps(merged);
      }
    } catch (error) {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsAPI.update({ heroStats, aboutUs, heroImages, branding, categories, skinTags, skinTypes, ageGroups, genders, productCategories, builderSteps, policies });
      toast.success('Settings updated successfully');
      setModalOpen(null);
    } catch (error) {
      toast.error('Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  const startCropAndUpload = (e, aspectRatio, onCropConfirm) => {
    const file = e.target.files[0];
    if (!file) return;
    setCropConfig({
      imageFile: file,
      aspectRatio,
      onCrop: async (croppedFile) => {
        setCropConfig(null);
        setUploading(true);
        const formData = new FormData();
        formData.append('image', croppedFile);
        try {
          const res = await uploadAPI.uploadImage(formData);
          onCropConfirm(res.data.url);
          toast.success('Image uploaded successfully');
        } catch (error) {
          toast.error('Failed to upload image');
        } finally {
          setUploading(false);
        }
      },
      onCancel: () => setCropConfig(null)
    });
    e.target.value = null; // Clear input so same file can be selected again
  };

  const handleImageUpload = (e) => {
    startCropAndUpload(e, 16 / 9, (url) => setAboutUs({ ...aboutUs, image: url }));
  };

  const handleBrandingImageUpload = (e) => {
    startCropAndUpload(e, 1, (url) => setBranding({ ...branding, logoImage: url }));
  };

  const handleHeroImageUpload = (e, key) => {
    startCropAndUpload(e, 4 / 5, (url) => setHeroImages({ ...heroImages, [key]: url }));
  };

  if (loading) {
    return (
      <AdminLayout title="Site Settings">
        <div className="flex justify-center items-center h-64">
          <div className="w-8 h-8 rounded-full border-4 border-rose-500 border-t-transparent animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Site Settings">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Site Settings</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Branding Settings Card */}
          <div
            onClick={() => setModalOpen('branding')}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer relative group flex flex-col items-start"
          >
            <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-500 mb-4">
              <FiEdit2 size={20} />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Site Branding</h2>
            <p className="text-gray-500 text-sm mt-1">Configure the main logo, typography names, and core identity.</p>
            <div className="mt-4 text-xs font-semibold text-purple-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
              Click to edit <span className="translate-x-0 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>

          {/* Hero Settings Card */}
          <div
            onClick={() => setModalOpen('hero')}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer relative group flex flex-col items-start"
          >
            <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center text-rose-500 mb-4">
              <FiEdit2 size={20} />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Homepage Hero Stats</h2>
            <p className="text-gray-500 text-sm mt-1">Configure the 3 statistics shown globally on the homepage banner.</p>
            <div className="mt-4 text-xs font-semibold text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
              Click to edit <span className="translate-x-0 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>

          {/* Hero Images Card */}
          <div
            onClick={() => setModalOpen('images')}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer relative group flex flex-col items-start"
          >
            <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-500 mb-4">
              <FiEdit2 size={20} />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Homepage Images</h2>
            <p className="text-gray-500 text-sm mt-1">Configure the 4 floating soap aesthetic images on the homepage.</p>
            <div className="mt-4 text-xs font-semibold text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
              Click to edit <span className="translate-x-0 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>

          {/* Shop Categories Card */}
          <div
            onClick={() => setModalOpen('categories')}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer relative group flex flex-col items-start"
          >
            <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-500 mb-4">
              <FiEdit2 size={20} />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Shop Categories</h2>
            <p className="text-gray-500 text-sm mt-1">Configure the visual category buttons on the homepage and anywhere categories are listed.</p>
            <div className="mt-4 text-xs font-semibold text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
              Click to edit <span className="translate-x-0 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>

          {/* About Settings Card */}
          <div
            onClick={() => setModalOpen('about')}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer relative group flex flex-col items-start"
          >
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500 mb-4">
              <FiEdit2 size={20} />
            </div>
            <h2 className="text-lg font-bold text-gray-900">About Us Page</h2>
            <p className="text-gray-500 text-sm mt-1">Configure the story and philosophy on the About page.</p>
            <div className="mt-4 text-xs font-semibold text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
              Click to edit <span className="translate-x-0 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>

          {/* Legal & Policies Card */}
          <div
            onClick={() => setModalOpen('policies')}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer relative group flex flex-col items-start"
          >
            <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500 mb-4">
              <FiFileText size={20} />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Legal & Policies</h2>
            <p className="text-gray-500 text-sm mt-1">Configure the Terms of Service, Privacy Policy, and Return Policy.</p>
            <div className="mt-4 text-xs font-semibold text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
              Click to edit <span className="translate-x-0 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>

          {/* Product Tags Settings Card */}
          <div
            onClick={() => setModalOpen('tags')}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer relative group flex flex-col items-start"
          >
            <div className="w-12 h-12 bg-cyan-50 rounded-xl flex items-center justify-center text-cyan-500 mb-4">
              <FiEdit2 size={20} />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Product Tags & Options</h2>
            <p className="text-gray-500 text-sm mt-1">Manage dynamic dropdowns for Skin Types, Skin Concerns, and Age Groups.</p>
            <div className="mt-4 text-xs font-semibold text-cyan-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
              Click to edit <span className="translate-x-0 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>

          {/* Builder Steps Settings Card */}
          <div
            onClick={() => setModalOpen('builderSteps')}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer relative group flex flex-col items-start"
          >
            <div className="w-12 h-12 bg-pink-50 rounded-xl flex items-center justify-center text-pink-500 mb-4">
              <FiEdit2 size={20} />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Builder Steps Configuration</h2>
            <p className="text-gray-500 text-sm mt-1">Change names and emojis of the custom soap builder steps.</p>
            <div className="mt-4 text-xs font-semibold text-pink-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
              Click to edit <span className="translate-x-0 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>
        </div>

        {/* MODALS */}
        {modalOpen === 'branding' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm overflow-y-auto pt-24" onClick={() => setModalOpen(null)}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <div>
                  <h3 className="font-display text-xl font-bold text-gray-900">Edit Site Branding</h3>
                </div>
                <button onClick={() => setModalOpen(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <FiX size={24} />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[60vh] overflow-y-auto px-1">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Main Brand Name</label>
                    <input type="text" value={branding.nameMain} onChange={(e) => setBranding({ ...branding, nameMain: e.target.value })} className="input-field" placeholder="e.g. Khushi" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Sub/Tagline Text</label>
                    <input type="text" value={branding.nameSub} onChange={(e) => setBranding({ ...branding, nameSub: e.target.value })} className="input-field" placeholder="e.g. ENTERPRISE" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fallback Emoji (if no image)</label>
                    <input type="text" value={branding.logoEmoji} onChange={(e) => setBranding({ ...branding, logoEmoji: e.target.value })} className="input-field" placeholder="e.g. 🧼" />
                  </div>
                  <div className="col-span-1 md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Logo Image (Optional, overrides emoji)</label>
                    <div className="flex items-center gap-2">
                      <input type="text" value={branding.logoImage || ''} onChange={(e) => setBranding({ ...branding, logoImage: e.target.value })} className="input-field" placeholder="https://..." />
                      <div className="relative flex-shrink-0">
                        <input type="file" accept="image/*" onChange={handleBrandingImageUpload} disabled={uploading} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                        <button type="button" disabled={uploading} className="btn-outline flex items-center gap-2 h-[42px] px-4 whitespace-nowrap">
                          <FiUploadCloud /> {uploading ? 'Uploading...' : 'Upload File'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                  <button type="button" onClick={() => setModalOpen(null)} className="btn-outline px-6 py-2">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary px-6 py-2">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {modalOpen === 'hero' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm" onClick={() => setModalOpen(null)}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <div>
                  <h3 className="font-display text-xl font-bold text-gray-900">Edit Hero Stats</h3>
                </div>
                <button onClick={() => setModalOpen(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <FiX size={24} />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Happy Customers</label>
                    <input type="text" value={heroStats.customers} onChange={(e) => setHeroStats({ ...heroStats, customers: e.target.value })} className="input-field" placeholder="e.g. 500+" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Unique Recipes</label>
                    <input type="text" value={heroStats.recipes} onChange={(e) => setHeroStats({ ...heroStats, recipes: e.target.value })} className="input-field" placeholder="e.g. 30+" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Average Rating</label>
                    <input type="text" value={heroStats.rating} onChange={(e) => setHeroStats({ ...heroStats, rating: e.target.value })} className="input-field" placeholder="e.g. 4.9★" />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                  <button type="button" onClick={() => setModalOpen(null)} className="btn-outline px-6 py-2">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary px-6 py-2">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {modalOpen === 'images' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm overflow-y-auto pt-24" onClick={() => setModalOpen(null)}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <div>
                  <h3 className="font-display text-xl font-bold text-gray-900">Edit Homepage Images</h3>
                </div>
                <button onClick={() => setModalOpen(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <FiX size={24} />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-6">
                <div className="space-y-6 max-h-[60vh] overflow-y-auto px-1">
                  {[1, 2, 3, 4].map(num => (
                    <div key={`img${num}`}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Image {num} URL</label>
                      <div className="flex items-center gap-2">
                        <input type="text" value={heroImages[`img${num}`] || ''} onChange={(e) => setHeroImages({ ...heroImages, [`img${num}`]: e.target.value })} className="input-field" placeholder="https://images.unsplash.com/..." />
                        <div className="relative flex-shrink-0">
                          <input type="file" accept="image/*" onChange={(e) => handleHeroImageUpload(e, `img${num}`)} disabled={uploading} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                          <button type="button" disabled={uploading} className="btn-outline flex items-center gap-2 h-[42px] px-4 whitespace-nowrap">
                            <FiUploadCloud /> {uploading ? 'Uploading...' : 'Upload File'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  <div className="grid grid-cols-1 gap-6 mt-8 pt-6 border-t border-gray-100">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Center Image URL</label>
                      <div className="flex items-center gap-2">
                        <input type="text" value={heroImages.badgeEmoji ?? ''} onChange={(e) => setHeroImages({ ...heroImages, badgeEmoji: e.target.value })} className="input-field" placeholder="/uploads/..." />
                        <div className="relative flex-shrink-0">
                          <input type="file" accept="image/*" onChange={(e) => handleHeroImageUpload(e, 'badgeEmoji')} disabled={uploading} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                          <button type="button" disabled={uploading} className="btn-outline flex items-center gap-2 h-[42px] px-4 whitespace-nowrap">
                            <FiUploadCloud /> {uploading ? 'Uploading...' : 'Upload File'}
                          </button>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Center Badge Text</label>
                      <input type="text" value={heroImages.badgeText ?? ''} onChange={(e) => setHeroImages({ ...heroImages, badgeText: e.target.value })} className="input-field" placeholder="PURE" />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                  <button type="button" onClick={() => setModalOpen(null)} className="btn-outline px-6 py-2">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary px-6 py-2">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {modalOpen === 'categories' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm overflow-y-auto pt-24" onClick={() => setModalOpen(null)}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl overflow-hidden animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <div>
                  <h3 className="font-display text-xl font-bold text-gray-900">Edit Shop Categories</h3>
                </div>
                <button onClick={() => setModalOpen(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <FiX size={24} />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-6">
                <div className="space-y-4 max-h-[60vh] overflow-y-auto px-1 pb-4">
                  {categories.map((cat, index) => (
                    <div key={index} className="relative grid grid-cols-1 md:grid-cols-5 gap-4 p-4 border border-gray-100 rounded-xl bg-gray-50/50 pt-8 mt-4">
                      {/* Delete button absolutely positioned top-right of the box */}
                      <button type="button" onClick={() => {
                        const newCats = [...categories];
                        newCats.splice(index, 1);
                        setCategories(newCats);
                      }} className="absolute top-2 right-2 text-red-400 hover:text-red-500 bg-white p-1 rounded-md border border-red-100 shadow-sm transition-colors">
                        <FiX size={14} />
                      </button>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">ID (Slug for URLs)</label>
                        <input type="text" value={cat.id} onChange={(e) => {
                          const newCats = [...categories];
                          newCats[index].id = e.target.value;
                          setCategories(newCats);
                        }} className="input-field text-sm p-2" placeholder="e.g. herbal" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Label</label>
                        <input type="text" value={cat.label} onChange={(e) => {
                          const newCats = [...categories];
                          newCats[index].label = e.target.value;
                          setCategories(newCats);
                        }} className="input-field text-sm p-2" placeholder="e.g. Herbal" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Emoji</label>
                        <input type="text" value={cat.emoji} onChange={(e) => {
                          const newCats = [...categories];
                          newCats[index].emoji = e.target.value;
                          setCategories(newCats);
                        }} className="input-field text-sm text-center p-2" placeholder="🌿" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Background Color</label>
                        <input type="color" value={cat.bgColor} onChange={(e) => {
                          const newCats = [...categories];
                          newCats[index].bgColor = e.target.value;
                          setCategories(newCats);
                        }} className="w-full h-9 rounded-lg cursor-pointer border border-gray-200" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Border Color</label>
                        <input type="color" value={cat.borderColor} onChange={(e) => {
                          const newCats = [...categories];
                          newCats[index].borderColor = e.target.value;
                          setCategories(newCats);
                        }} className="w-full h-9 rounded-lg cursor-pointer border border-gray-200" />
                      </div>
                    </div>
                  ))}

                  <button type="button" onClick={() => setCategories([...categories, { id: 'new-category', label: 'New Category', emoji: '✨', bgColor: '#ffffff', borderColor: '#e5e7eb' }])}
                    className="w-full mt-4 py-3 border-2 border-dashed border-gray-200 rounded-xl text-gray-500 hover:text-indigo-500 hover:border-indigo-200 hover:bg-indigo-50 transition-colors font-medium flex justify-center items-center gap-2">
                    <span className="text-lg leading-none">+</span> Add New Category
                  </button>
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                  <button type="button" onClick={() => setModalOpen(null)} className="btn-outline px-6 py-2">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary px-6 py-2">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {modalOpen === 'about' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm overflow-y-auto pt-24" onClick={() => setModalOpen(null)}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <div>
                  <h3 className="font-display text-xl font-bold text-gray-900">Edit About Us Page</h3>
                </div>
                <button onClick={() => setModalOpen(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <FiX size={24} />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-6">
                <div className="space-y-4 max-h-[60vh] overflow-y-auto px-1">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Hero Title</label>
                    <input type="text" value={aboutUs.heroTitle} onChange={(e) => setAboutUs({ ...aboutUs, heroTitle: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                    <div className="flex items-center gap-2">
                      <input type="text" value={aboutUs.image || ''} onChange={(e) => setAboutUs({ ...aboutUs, image: e.target.value })} className="input-field" placeholder="https://images.unsplash.com/..." />
                      <div className="relative flex-shrink-0">
                        <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                        <button type="button" disabled={uploading} className="btn-outline flex items-center gap-2 h-[42px] px-4 whitespace-nowrap">
                          <FiUploadCloud /> {uploading ? 'Uploading...' : 'Upload File'}
                        </button>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Hero Subtitle</label>
                    <textarea rows="3" value={aboutUs.heroSubtitle} onChange={(e) => setAboutUs({ ...aboutUs, heroSubtitle: e.target.value })} className="input-field" />
                  </div>
                  <h3 className="font-semibold text-gray-800 pt-4 border-t border-gray-100">Our Philosophy</h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Philosophy - Paragraph 1</label>
                    <textarea rows="4" value={aboutUs.philosophyP1} onChange={(e) => setAboutUs({ ...aboutUs, philosophyP1: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Philosophy - Paragraph 2</label>
                    <textarea rows="4" value={aboutUs.philosophyP2} onChange={(e) => setAboutUs({ ...aboutUs, philosophyP2: e.target.value })} className="input-field" />
                  </div>
                  <h3 className="font-semibold text-gray-800 pt-4 border-t border-gray-100">The Artisan Approach</h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Artisan Approach Text</label>
                    <textarea rows="4" value={aboutUs.artisanText} onChange={(e) => setAboutUs({ ...aboutUs, artisanText: e.target.value })} className="input-field" />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                  <button type="button" onClick={() => setModalOpen(null)} className="btn-outline px-6 py-2">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary px-6 py-2">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {modalOpen === 'tags' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm overflow-y-auto pt-24" onClick={() => setModalOpen(null)}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <div>
                  <h3 className="font-display text-xl font-bold text-gray-900">Edit Product Tags And Category</h3>
                  <p className="text-sm text-gray-500 mt-1">Enter values separated by commas.</p>
                </div>
                <button onClick={() => setModalOpen(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <FiX size={24} />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-6">
                <div className="space-y-6 max-h-[60vh] overflow-y-auto px-1 pb-4">

                  {/* Product Categories Section */}
                  <div>
                    <h4 className="font-display font-semibold text-gray-800 text-lg mb-3">Product Categories</h4>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {productCategories.map(cat => (
                        <div key={cat} className="badge bg-amber-500 text-white text-sm capitalize flex items-center pr-1 transition-all">
                          <span className="px-2 py-1">{cat.replace('_', ' ')}</span>
                          <button type="button" onClick={() => handleRemoveTag('productCategories', cat)}
                            className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-black/20 ml-1 transition-colors">
                            <FiX size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      {!showInput.productCategories ? (
                        <button type="button" onClick={() => setShowInput(p => ({ ...p, productCategories: true }))}
                          className="bg-amber-100 text-amber-600 hover:bg-amber-200 text-sm font-medium px-4 py-1.5 rounded-full shadow-sm transition-colors flex items-center gap-1">
                          <FiPlus size={16} /> Add Category
                        </button>
                      ) : (
                        <>
                          <input value={newTagInput.productCategories} onChange={e => setNewTagInput(p => ({ ...p, productCategories: e.target.value }))}
                            className="input-field py-1.5 px-3 border-gray-200 text-sm w-48 focus:ring-amber-500 rounded-lg" placeholder="Type new category..."
                            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddTag('productCategories'))} autoFocus />
                          <button type="button" onClick={() => handleAddTag('productCategories')}
                            className="bg-amber-500 text-white hover:bg-amber-600 text-sm font-medium px-4 py-1.5 rounded-lg shadow-sm transition-colors flex items-center">
                            OK
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <hr className="border-gray-100" />

                  {/* Skin Tags Section */}
                  <div>
                    <h4 className="font-display font-semibold text-gray-800 text-lg mb-3">Skin Tags</h4>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {skinTags.map(tag => (
                        <div key={tag} className="badge bg-rose-500 text-white text-sm capitalize flex items-center pr-1 transition-all">
                          <span className="px-2 py-1">{tag.replace('_', ' ')}</span>
                          <button type="button" onClick={() => handleRemoveTag('skinTags', tag)}
                            className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-black/20 ml-1 transition-colors">
                            <FiX size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      {!showInput.skinTags ? (
                        <button type="button" onClick={() => setShowInput(p => ({ ...p, skinTags: true }))}
                          className="bg-rose-100 text-rose-600 hover:bg-rose-200 text-sm font-medium px-4 py-1.5 rounded-full shadow-sm transition-colors flex items-center gap-1">
                          <FiPlus size={16} /> Add Tag
                        </button>
                      ) : (
                        <>
                          <input value={newTagInput.skinTags} onChange={e => setNewTagInput(p => ({ ...p, skinTags: e.target.value }))}
                            className="input-field py-1.5 px-3 border-gray-200 text-sm w-48 focus:ring-rose-500 rounded-lg" placeholder="Type new tag..."
                            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddTag('skinTags'))} autoFocus />
                          <button type="button" onClick={() => handleAddTag('skinTags')}
                            className="bg-rose-500 text-white hover:bg-rose-600 text-sm font-medium px-4 py-1.5 rounded-lg shadow-sm transition-colors flex items-center">
                            OK
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <hr className="border-gray-100" />

                  {/* Skin Types Section */}
                  <div>
                    <h4 className="font-display font-semibold text-gray-800 text-lg mb-3">Skin Type</h4>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {skinTypes.map(type => (
                        <div key={type} className="badge bg-purple-500 text-white text-sm capitalize flex items-center pr-1 transition-all">
                          <span className="px-2 py-1">{type.replace('_', ' ')}</span>
                          <button type="button" onClick={() => handleRemoveTag('skinTypes', type)}
                            className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-black/20 ml-1 transition-colors">
                            <FiX size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      {!showInput.skinTypes ? (
                        <button type="button" onClick={() => setShowInput(p => ({ ...p, skinTypes: true }))}
                          className="bg-purple-100 text-purple-600 hover:bg-purple-200 text-sm font-medium px-4 py-1.5 rounded-full shadow-sm transition-colors flex items-center gap-1">
                          <FiPlus size={16} /> Add Type
                        </button>
                      ) : (
                        <>
                          <input value={newTagInput.skinTypes} onChange={e => setNewTagInput(p => ({ ...p, skinTypes: e.target.value }))}
                            className="input-field py-1.5 px-3 border-gray-200 text-sm w-48 focus:ring-purple-500 rounded-lg" placeholder="Type new type..."
                            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddTag('skinTypes'))} autoFocus />
                          <button type="button" onClick={() => handleAddTag('skinTypes')}
                            className="bg-purple-500 text-white hover:bg-purple-600 text-sm font-medium px-4 py-1.5 rounded-lg shadow-sm transition-colors flex items-center">
                            OK
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <hr className="border-gray-100" />

                  {/* Age Group Section */}
                  <div>
                    <h4 className="font-display font-semibold text-gray-800 text-lg mb-3">Age Group</h4>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {ageGroups.map(age => (
                        <div key={age} className="badge bg-blue-500 text-white text-sm capitalize flex items-center pr-1 transition-all">
                          <span className="px-2 py-1">{age.replace('_', ' ')}</span>
                          <button type="button" onClick={() => handleRemoveTag('ageGroups', age)}
                            className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-black/20 ml-1 transition-colors">
                            <FiX size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      {!showInput.ageGroups ? (
                        <button type="button" onClick={() => setShowInput(p => ({ ...p, ageGroups: true }))}
                          className="bg-blue-100 text-blue-600 hover:bg-blue-200 text-sm font-medium px-4 py-1.5 rounded-full shadow-sm transition-colors flex items-center gap-1">
                          <FiPlus size={16} /> Add Age
                        </button>
                      ) : (
                        <>
                          <input value={newTagInput.ageGroups} onChange={e => setNewTagInput(p => ({ ...p, ageGroups: e.target.value }))}
                            className="input-field py-1.5 px-3 border-gray-200 text-sm w-48 focus:ring-blue-500 rounded-lg" placeholder="Type new age group..."
                            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddTag('ageGroups'))} autoFocus />
                          <button type="button" onClick={() => handleAddTag('ageGroups')}
                            className="bg-blue-500 text-white hover:bg-blue-600 text-sm font-medium px-4 py-1.5 rounded-lg shadow-sm transition-colors flex items-center">
                            OK
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <hr className="border-gray-100" />

                  {/* Genders Section */}
                  <div>
                    <h4 className="font-display font-semibold text-gray-800 text-lg mb-3">Gender Options</h4>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {genders.map(gender => (
                        <div key={gender} className="badge bg-indigo-500 text-white text-sm capitalize flex items-center pr-1 transition-all">
                          <span className="px-2 py-1">{gender.replace('_', ' ')}</span>
                          <button type="button" onClick={() => handleRemoveTag('genders', gender)}
                            className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-black/20 ml-1 transition-colors">
                            <FiX size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      {!showInput.genders ? (
                        <button type="button" onClick={() => setShowInput(p => ({ ...p, genders: true }))}
                          className="bg-indigo-100 text-indigo-600 hover:bg-indigo-200 text-sm font-medium px-4 py-1.5 rounded-full shadow-sm transition-colors flex items-center gap-1">
                          <FiPlus size={16} /> Add Gender
                        </button>
                      ) : (
                        <>
                          <input value={newTagInput.genders} onChange={e => setNewTagInput(p => ({ ...p, genders: e.target.value }))}
                            className="input-field py-1.5 px-3 border-gray-200 text-sm w-48 focus:ring-indigo-500 rounded-lg" placeholder="Type new gender..."
                            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddTag('genders'))} autoFocus />
                          <button type="button" onClick={() => handleAddTag('genders')}
                            className="bg-indigo-500 text-white hover:bg-indigo-600 text-sm font-medium px-4 py-1.5 rounded-lg shadow-sm transition-colors flex items-center">
                            OK
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                </div>

                <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                  <button type="button" onClick={() => setModalOpen(null)} className="btn-outline px-6 py-2">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary px-6 py-2">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {modalOpen === 'builderSteps' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm overflow-y-auto pt-24" onClick={() => setModalOpen(null)}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl overflow-hidden animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <div>
                  <h3 className="font-display text-xl font-bold text-gray-900">Builder Steps Configuration</h3>
                  <p className="text-sm text-gray-500 mt-1">Configure step labels and emojis.</p>
                </div>
                <button onClick={() => setModalOpen(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <FiX size={24} />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-6">
                <div className="space-y-4 max-h-[60vh] overflow-y-auto px-1 pb-4">
                  {builderSteps.map((stepObj) => (
                    <div key={stepObj.id} className="relative grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border border-gray-100 rounded-xl bg-gray-50/50">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Step Name (Internal ID: {stepObj.id})</label>
                        <input type="text" value={stepObj.title} onChange={(e) => {
                          const newSteps = [...builderSteps];
                          const idx = newSteps.findIndex(s => s.id === stepObj.id);
                          newSteps[idx].title = e.target.value;
                          setBuilderSteps(newSteps);
                        }} className="input-field text-sm p-2" placeholder="e.g. Choose Base" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Emoji</label>
                        <input type="text" value={stepObj.emoji} onChange={(e) => {
                          const newSteps = [...builderSteps];
                          const idx = newSteps.findIndex(s => s.id === stepObj.id);
                          newSteps[idx].emoji = e.target.value;
                          setBuilderSteps(newSteps);
                        }} className="input-field text-sm text-center p-2" placeholder="🧴" />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                  <button type="button" onClick={() => setModalOpen(null)} className="btn-outline px-6 py-2">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary px-6 py-2">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {modalOpen === 'policies' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm overflow-y-auto pt-24" onClick={() => setModalOpen(null)}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-5xl overflow-hidden animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <div>
                  <h3 className="font-display text-xl font-bold text-gray-900">Site Policies Configuration</h3>
                  <p className="text-sm text-gray-500 mt-1">Update legal documents and store policies.</p>
                </div>
                <button onClick={() => setModalOpen(null)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <FiX size={24} />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-6">
                <div className="space-y-8 max-h-[60vh] overflow-y-auto px-1 pb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Terms and Conditions</label>
                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                      <ReactQuill theme="snow" value={policies.termsAndConditions} onChange={val => setPolicies({ ...policies, termsAndConditions: val })} className="bg-white" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Privacy Policy</label>
                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                      <ReactQuill theme="snow" value={policies.privacyPolicy} onChange={val => setPolicies({ ...policies, privacyPolicy: val })} className="bg-white" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Return Policy</label>
                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                      <ReactQuill theme="snow" value={policies.returnPolicy} onChange={val => setPolicies({ ...policies, returnPolicy: val })} className="bg-white" />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                  <button type="button" onClick={() => setModalOpen(null)} className="btn-outline px-6 py-2">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary px-6 py-2">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        
        {cropConfig && <ImageCropperModal {...cropConfig} />}
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
