const mongoose = require('mongoose');

const soapBaseSchema = new mongoose.Schema({
  key: {
    type: String,
    required: [true, 'Base key is required'],
    unique: true,
    lowercase: true,
    trim: true,
    // e.g. "shea_butter", "coconut_oil"
  },
  name: {
    type: String,
    required: [true, 'Base name is required'],
    trim: true,
  },
  description: {
    type: String,
    default: '',
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
  },
  color: {
    type: String,
    default: '#F5DEB3', // hex for visual preview in builder
  },
  benefits: [String],
  skinSuitable: [{
    type: String,
    enum: ['dry', 'oily', 'combination', 'sensitive', 'normal', 'all'],
  }],
  image: String,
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

module.exports = mongoose.model('SoapBase', soapBaseSchema);
