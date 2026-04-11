const express = require('express');
const router = express.Router();
const asyncHandler = require('express-async-handler');
const Ingredient = require('../models/Ingredient');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/', asyncHandler(async (req, res) => {
  const ingredients = await Ingredient.find({ isActive: true }).populate('incompatibleWith', 'name');
  res.json({ success: true, ingredients });
}));

router.post('/', protect, adminOnly, asyncHandler(async (req, res) => {
  const ingredient = await Ingredient.create(req.body);
  res.status(201).json({ success: true, ingredient });
}));

router.put('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  const ingredient = await Ingredient.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, ingredient });
}));

router.delete('/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  await Ingredient.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Ingredient deleted' });
}));

module.exports = router;
