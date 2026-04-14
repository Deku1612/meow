const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  isFeatured: { type: Boolean, default: false },
}, { timestamps: true });

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
  },
  shortDescription: {
    type: String,
    maxlength: 200,
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
  },
  discountPrice: {
    type: Number,
    default: 0,
  },
  images: [{
    url: { type: String, required: true },
    alt: String,
    public_id: String,
  }],
  category: {
    type: String,
    required: true,
    enum: ['handmade', 'herbal', 'luxury', 'organic', 'medicated', 'kids', 'custom'],
  },
  ingredients: [String],
  essentialOils: [String],
  skinTags: [{
    type: String,
    enum: ['acne', 'dry_skin', 'oily_skin', 'sensitive', 'anti_aging', 'brightening', 'moisturizing', 'exfoliating', 'normal','dark_spots'],
  }],
  skinType: [{
    type: String,
    enum: ['dry', 'oily', 'combination', 'sensitive', 'normal', 'all'],
  }],
  ageGroup: [{
    type: String,
    enum: ['kids', 'teens', 'adults', 'seniors', 'all'],
  }],
  gender: {
    type: String,
    enum: ['male', 'female', 'unisex'],
    default: 'unisex',
  },
  weight: { type: Number, default: 100 }, // grams
  stock: {
    type: Number,
    required: true,
    default: 0,
  },
  isAvailable: {
    type: Boolean,
    default: true,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  salesCount: {
    type: Number,
    default: 0,
  },
  reviews: [reviewSchema],
  rating: {
    type: Number,
    default: 0,
  },
  numReviews: {
    type: Number,
    default: 0,
  },
  benefits: [String],
  howToUse: String,
  netWeight: String,
  shelfLife: String,
}, { timestamps: true });

// Auto-generate slug
productSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') + '-' + Date.now();
  }
  next();
});

// Calculate average rating
productSchema.methods.calcAverageRating = function () {
  if (this.reviews.length === 0) {
    this.rating = 0;
    this.numReviews = 0;
  } else {
    const total = this.reviews.reduce((sum, r) => sum + r.rating, 0);
    this.rating = (total / this.reviews.length).toFixed(1);
    this.numReviews = this.reviews.length;
  }
};

module.exports = mongoose.model('Product', productSchema);
