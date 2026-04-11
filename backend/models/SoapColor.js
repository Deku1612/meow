const mongoose = require('mongoose');

const soapColorSchema = new mongoose.Schema({
  key: {
    type: String,
    required: [true, 'Color key is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  name: {
    type: String,
    required: [true, 'Color name is required'],
    trim: true,
  },
  hex: {
    type: String,
    required: [true, 'Hex code is required'],
    match: [/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, 'Invalid hex color'],
  },
  description: {
    type: String,
    default: '',
  },
  priceAdd: {
    type: Number,
    default: 0,
  },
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

module.exports = mongoose.model('SoapColor', soapColorSchema);
