const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  heroStats: {
    customers: { type: String, default: '500+' },
    recipes: { type: String, default: '30+' },
    rating: { type: String, default: '4.9★' }
  },
  aboutUs: {
    heroTitle: { type: String, default: 'The heart behind Khushi' },
    heroSubtitle: { type: String, default: 'Crafting pure, botanical magic for your skin using time-honored traditions, artisan techniques, and zero compromise.' },
    philosophyP1: { type: String, default: 'At Khushi Enterprise, we believe that skincare should be an act of self-care and respect — for your body and for the earth. What goes on your skin goes into your body, which is why everything we make is formulated strictly with nature\'s purest ingredients.' },
    philosophyP2: { type: String, default: 'We never use harsh commercial detergents, synthetic fragrances, or artificial hardening agents. Instead, our soaps are rich in natural glycerin, creating a creamy, dense lather that cleanses without stripping away natural moisture.' },
    artisanText: { type: String, default: 'Every single bar of soap is crafted by hand in small, meticulous batches. We believe that true luxury lies in the details. From sourcing ethical, organic oils to waiting patiently through the curing process, our traditional methodology ensures that every soap bar offers peak performance, gentle cleansing, and exquisite aromas.' },
  },
  heroImages: {
    img1: { type: String, default: 'https://images.unsplash.com/photo-1583248369069-9d91f1640fe6?w=300' },
    img2: { type: String, default: 'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?w=300' },
    img3: { type: String, default: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=300' },
    img4: { type: String, default: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=300' },
    badgeEmoji: { type: String, default: '🧼' },
    badgeText: { type: String, default: 'PURE' }
  },
  branding: {
    nameMain: { type: String, default: 'Khushi' },
    nameSub: { type: String, default: 'ENTERPRISE' },
    logoEmoji: { type: String, default: '🧼' },
    logoImage: { type: String, default: '' },
  },
  categories: {
    type: [{
      id: String,
      label: String,
      emoji: String,
      bgColor: String,
      borderColor: String
    }],
    default: [
      { id: 'herbal', label: 'Herbal', emoji: '🌿', bgColor: '#dcfce7', borderColor: '#bbf7d0' },
      { id: 'luxury', label: 'Luxury', emoji: '✨', bgColor: '#fef3c7', borderColor: '#fde68a' },
      { id: 'medicated', label: 'Medicated', emoji: '🏥', bgColor: '#e0f2fe', borderColor: '#bae6fd' },
      { id: 'organic', label: 'Organic', emoji: '🌱', bgColor: '#ecfccb', borderColor: '#d9f99d' },
      { id: 'kids', label: 'For Kids', emoji: '🐣', bgColor: '#fce7f3', borderColor: '#fbcfe8' },
      { id: 'handmade', label: 'Handmade', emoji: '🤲', bgColor: '#f3e8ff', borderColor: '#e9d5ff' },
    ]
  },
  skinTags: {
    type: [String],
    default: ['acne', 'dry_skin', 'oily_skin', 'sensitive', 'anti_aging', 'brightening', 'moisturizing', 'exfoliating', 'normal']
  },
  skinTypes: {
    type: [String],
    default: ['dry', 'oily', 'combination', 'sensitive', 'normal', 'all']
  },
  ageGroups: {
    type: [String],
    default: ['kids', 'teens', 'adults', 'seniors', 'all']
  },
  genders: {
    type: [String],
    default: ['unisex', 'female', 'male']
  },
  productCategories: {
    type: [String],
    default: ['herbal', 'luxury', 'medicated', 'organic', 'kids', 'handmade']
  },
  builderSteps: {
    type: [{
      id: Number, 
      title: String,
      emoji: String
    }],
    default: [
      { id: 1, title: 'Choose Base', emoji: '🧴' },
      { id: 2, title: 'Add Ingredients', emoji: '🌿' },
      { id: 3, title: 'Essential Oils', emoji: '💧' },
      { id: 4, title: 'Pick Color', emoji: '🎨' },
      { id: 5, title: 'Choose Shape', emoji: '🔷' },
      { id: 6, title: 'Gift Option', emoji: '🎁' },
    ]
  },
  policies: {
    termsAndConditions: { type: String, default: 'Default Terms and Conditions. Please update these in the admin panel.' },
    privacyPolicy: { type: String, default: 'Default Privacy Policy. Please update these in the admin panel.' },
    returnPolicy: { type: String, default: 'Default Return Policy. Please update these in the admin panel.' },
  }
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
