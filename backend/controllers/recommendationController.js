const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');

// Skin condition to tag mapping
const CONDITION_TO_TAGS = {
  acne: ['acne', 'oily_skin'],
  dry_skin: ['dry_skin', 'moisturizing'],
  oily_skin: ['oily_skin'],
  sensitive: ['sensitive', 'moisturizing'],
  dark_spots: ['brightening'],
  aging: ['anti_aging', 'moisturizing'],
  eczema: ['sensitive', 'moisturizing'],
  dandruff: ['acne'],
  tan: ['brightening', 'exfoliating'],
  normal: ['moisturizing', 'normal'],
};

// @desc    Get skin-based recommendations
// @route   POST /api/recommendations
const getRecommendations = asyncHandler(async (req, res) => {
  const { condition, skinType, ageGroup, gender } = req.body;

  const tags = CONDITION_TO_TAGS[condition] || [condition];

  const query = {
    isAvailable: true,
    $or: [
      { skinTags: { $in: tags } },
      { skinType: { $in: [skinType, 'all'] } },
    ],
  };

  if (ageGroup && ageGroup !== 'any') {
    query.ageGroup = { $in: [ageGroup, 'all'] };
  }

  if (gender && gender !== 'any') {
    query.gender = { $in: [gender, 'unisex'] };
  }

  const products = await Product.find(query)
    .sort({ rating: -1 })
    .limit(8)
    .select('name price images rating numReviews skinTags shortDescription slug');

  // Score products by relevance
  const scored = products.map((p) => {
    const matchedTags = p.skinTags.filter((t) => tags.includes(t)).length;
    return { ...p.toObject(), relevanceScore: matchedTags };
  }).sort((a, b) => b.relevanceScore - a.relevanceScore);

  res.json({
    success: true,
    recommendations: scored,
    query: { condition, skinType, ageGroup, gender },
    tagsUsed: tags,
  });
});

// @desc    Get available skin conditions and options
// @route   GET /api/recommendations/options
const getRecommendationOptions = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    options: {
      conditions: [
        { id: 'acne', label: 'Acne & Pimples', emoji: '😔', description: 'Frequent breakouts, blackheads' },
        { id: 'dry_skin', label: 'Dry Skin', emoji: '🏜️', description: 'Flaky, tight, rough skin' },
        { id: 'oily_skin', label: 'Oily Skin', emoji: '💧', description: 'Shiny, greasy skin' },
        { id: 'sensitive', label: 'Sensitive Skin', emoji: '🌸', description: 'Easily irritated or reddened' },
        { id: 'dark_spots', label: 'Dark Spots', emoji: '🔅', description: 'Uneven skin tone, pigmentation' },
        { id: 'aging', label: 'Anti-Aging', emoji: '⏳', description: 'Fine lines, dullness' },
        { id: 'eczema', label: 'Eczema / Rashes', emoji: '🔴', description: 'Itchy, inflamed patches' },
        { id: 'tan', label: 'Tan Removal', emoji: '☀️', description: 'Sun-tanned, darkened skin' },
        { id: 'normal', label: 'Normal / Maintenance', emoji: '✨', description: 'Just daily care' },
      ],
      skinTypes: [
        { id: 'dry', label: 'Dry' },
        { id: 'oily', label: 'Oily' },
        { id: 'combination', label: 'Combination' },
        { id: 'sensitive', label: 'Sensitive' },
        { id: 'normal', label: 'Normal' },
      ],
      ageGroups: [
        { id: 'kids', label: 'Kids (under 12)' },
        { id: 'teens', label: 'Teens (12–19)' },
        { id: 'adults', label: 'Adults (20–50)' },
        { id: 'seniors', label: 'Seniors (50+)' },
      ],
      genders: [
        { id: 'male', label: 'Male' },
        { id: 'female', label: 'Female' },
        { id: 'unisex', label: 'Prefer not to say' },
      ],
    },
  });
});

module.exports = { getRecommendations, getRecommendationOptions };
