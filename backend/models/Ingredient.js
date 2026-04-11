const mongoose = require('mongoose');

const ingredientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Ingredient name is required'],
    unique: true,
    trim: true,
  },
  type: {
    type: String,
    // essential_oil and fragrance are the "oils" in the builder
    enum: ['additive', 'essential_oil', 'fragrance', 'exfoliant', 'butter', 'clay'],
    required: true,
  },
  description: String,
  benefits: [String],
  skinSuitable: [{
    type: String,
    enum: ['dry', 'oily', 'combination', 'sensitive', 'normal', 'all'],
  }],
  // Compatible soap base KEYS (free-text, matches SoapBase.key)
  compatibleBases: [String],
  // Ingredients that CANNOT be used together
  incompatibleWith: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ingredient',
  }],
  priceAdd: {
    type: Number,
    default: 0,
  },
  image: String,
  color: String,
  isActive: {
    type: Boolean,
    default: true,
  },
  sortOrder: {
    type: Number,
    default: 0,
  },
  incompatibleElements: [{
    type: String
  }],
}, { timestamps: true });

module.exports = mongoose.model('Ingredient', ingredientSchema);
