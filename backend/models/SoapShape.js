const mongoose = require('mongoose');

const soapShapeSchema = new mongoose.Schema({
  key: {
    type: String,
    required: [true, 'Shape key is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  name: {
    type: String,
    required: [true, 'Shape name is required'],
    trim: true,
  },
  icon: {
    type: String,
    default: '🧼', // emoji shown in builder
  },
  description: {
    type: String,
    default: '',
  },
  priceAdd: {
    type: Number,
    default: 0, // some shapes might cost extra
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

module.exports = mongoose.model('SoapShape', soapShapeSchema);
