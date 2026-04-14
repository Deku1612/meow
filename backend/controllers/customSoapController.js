const asyncHandler = require('express-async-handler');
const Ingredient = require('../models/Ingredient');
const SoapBase = require('../models/SoapBase');
const SoapShape = require('../models/SoapShape');
const SoapColor = require('../models/SoapColor');
const Settings = require('../models/Settings');

// @desc    Get full builder config from DB
// @route   GET /api/custom-soap/config
const getBuilderConfig = asyncHandler(async (req, res) => {
  const [bases, shapes, colors, ingredients, settings] = await Promise.all([
    SoapBase.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }),
    SoapShape.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }),
    SoapColor.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }),
    Ingredient.find({ isActive: true }).populate('incompatibleWith', 'name').sort({ sortOrder: 1, name: 1 }),
    Settings.findOne()
  ]);

  const additives = ingredients.filter(i => ['additive', 'exfoliant', 'clay', 'butter'].includes(i.type));
  const essentialOils = ingredients.filter(i => ['essential_oil', 'fragrance'].includes(i.type));

  res.json({
    success: true,
    config: { bases, shapes, colors, additives, essentialOils, builderSteps: settings?.builderSteps || [] },
  });
});

// @desc    Get compatible ingredients for a selected base
// @route   GET /api/custom-soap/compatible/:baseId
const getCompatibleIngredients = asyncHandler(async (req, res) => {
  const { baseId } = req.params;
  const { selectedIngredients } = req.query;

  // Validate base exists
  const base = await SoapBase.findById(baseId);
  if (!base) {
    res.status(404);
    throw new Error('Soap base not found');
  }

  // Fetch ingredients compatible with this base key
  let ingredients = await Ingredient.find({
    isActive: true,
    $or: [
      { compatibleBases: { $in: [base.key] } },
      { compatibleBases: { $size: 0 } },
    ],
  }).populate('incompatibleWith', 'name _id');

  // Mark incompatibles based on already-selected ingredients
  if (selectedIngredients) {
    const selected = selectedIngredients.split(',').filter(Boolean);
    const incompatibleIds = new Set();

    for (const ing of ingredients) {
      if (selected.includes(ing._id.toString())) {
        ing.incompatibleWith.forEach(inc => incompatibleIds.add(inc._id.toString()));
      }
    }

    ingredients = ingredients.map(ing => ({
      ...ing.toObject(),
      isDisabled: incompatibleIds.has(ing._id.toString()),
      disabledReason: incompatibleIds.has(ing._id.toString())
        ? 'Not compatible with your selected ingredients 💡'
        : null,
    }));
  }

  res.json({ success: true, ingredients });
});

// @desc    Calculate dynamic price from DB values
// @route   POST /api/custom-soap/calculate-price
const calculatePrice = asyncHandler(async (req, res) => {
  const { baseId, ingredientIds = [], essentialOilIds = [], colorId, shapeId, isGift } = req.body;

  const base = await SoapBase.findById(baseId);
  if (!base) {
    res.status(400);
    throw new Error('Invalid base selected');
  }

  const [ingredientDocs, oilDocs, colorDoc, shapeDoc] = await Promise.all([
    Ingredient.find({ _id: { $in: ingredientIds } }),
    Ingredient.find({ _id: { $in: essentialOilIds } }),
    colorId ? SoapColor.findById(colorId) : Promise.resolve(null),
    shapeId ? SoapShape.findById(shapeId) : Promise.resolve(null),
  ]);

  const ingredientExtra = ingredientDocs.reduce((s, i) => s + (i.priceAdd || 0), 0);
  const oilExtra = oilDocs.reduce((s, o) => s + (o.priceAdd || 0), 0);
  const colorExtra = colorDoc?.priceAdd || 0;
  const shapeExtra = shapeDoc?.priceAdd || 0;
  const giftExtra = isGift ? 50 : 0;
  const total = base.price + ingredientExtra + oilExtra + colorExtra + shapeExtra + giftExtra;

  res.json({
    success: true,
    breakdown: {
      base: base.price,
      ingredients: ingredientExtra,
      essentialOils: oilExtra,
      color: colorExtra,
      shape: shapeExtra,
      gift: giftExtra,
      total,
    },
  });
});

module.exports = { getBuilderConfig, getCompatibleIngredients, calculatePrice };
