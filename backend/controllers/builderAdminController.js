const asyncHandler = require('express-async-handler');
const SoapBase   = require('../models/SoapBase');
const SoapShape  = require('../models/SoapShape');
const SoapColor  = require('../models/SoapColor');
const Ingredient = require('../models/Ingredient');

// ── Helper: generic CRUD factory ─────────────────────────────────────────────
const makeHandlers = (Model, label) => ({
  getAll: asyncHandler(async (req, res) => {
    const docs = await Model.find().sort({ sortOrder: 1, name: 1 });
    res.json({ success: true, data: docs });
  }),

  getOne: asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) { res.status(404); throw new Error(`${label} not found`); }
    res.json({ success: true, data: doc });
  }),

  create: asyncHandler(async (req, res) => {
    const doc = await Model.create(req.body);
    res.status(201).json({ success: true, data: doc, message: `${label} created` });
  }),

  update: asyncHandler(async (req, res) => {
    const doc = await Model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!doc) { res.status(404); throw new Error(`${label} not found`); }
    res.json({ success: true, data: doc, message: `${label} updated` });
  }),

  remove: asyncHandler(async (req, res) => {
    const doc = await Model.findByIdAndDelete(req.params.id);
    if (!doc) { res.status(404); throw new Error(`${label} not found`); }
    res.json({ success: true, message: `${label} deleted` });
  }),

  toggleActive: asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) { res.status(404); throw new Error(`${label} not found`); }
    doc.isActive = !doc.isActive;
    await doc.save();
    res.json({ success: true, data: doc, message: `${label} ${doc.isActive ? 'activated' : 'deactivated'}` });
  }),

  reorder: asyncHandler(async (req, res) => {
    // req.body.order = [{ id, sortOrder }, ...]
    const { order } = req.body;
    await Promise.all(order.map(({ id, sortOrder }) =>
      Model.findByIdAndUpdate(id, { sortOrder })
    ));
    res.json({ success: true, message: 'Order saved' });
  }),
});

// ── Incompatibility Rules ──────────────────────────────────────────────────────
const setIncompat = (Model, label) => asyncHandler(async (req, res) => {
  const { incompatibleElements } = req.body;
  const doc = await Model.findById(req.params.id);
  if (!doc) { res.status(404); throw new Error(`${label} not found`); }

  const oldElements = doc.incompatibleElements || [];
  const newElements = incompatibleElements || [];

  const added = newElements.filter(id => !oldElements.includes(id));
  const removed = oldElements.filter(id => !newElements.includes(id));

  const targets = [
    require('../models/SoapBase'),
    require('../models/SoapShape'),
    require('../models/SoapColor'),
    require('../models/Ingredient')
  ];

  if (added.length > 0) {
    await Promise.all(targets.map(M => 
      M.updateMany({ _id: { $in: added } }, { $addToSet: { incompatibleElements: doc._id.toString() } })
    ));
  }
  
  if (removed.length > 0) {
    await Promise.all(targets.map(M => 
      M.updateMany({ _id: { $in: removed } }, { $pull: { incompatibleElements: doc._id.toString() } })
    ));
  }

  doc.incompatibleElements = newElements;
  await doc.save();

  res.json({ success: true, data: doc, message: 'Compatibility rules bilaterally saved' });
});

const baseHandlers       = makeHandlers(SoapBase,   'Soap base');
const shapeHandlers      = makeHandlers(SoapShape,  'Shape');
const colorHandlers      = makeHandlers(SoapColor,  'Color');
const ingredientHandlers = makeHandlers(Ingredient, 'Ingredient');

module.exports = {
  // Bases
  getBases:       baseHandlers.getAll,
  getBase:        baseHandlers.getOne,
  createBase:     baseHandlers.create,
  updateBase:     baseHandlers.update,
  deleteBase:     baseHandlers.remove,
  toggleBase:     baseHandlers.toggleActive,
  reorderBases:   baseHandlers.reorder,
  setBaseIncompat: setIncompat(SoapBase, 'Base'),

  // Shapes
  getShapes:      shapeHandlers.getAll,
  getShape:       shapeHandlers.getOne,
  createShape:    shapeHandlers.create,
  updateShape:    shapeHandlers.update,
  deleteShape:    shapeHandlers.remove,
  toggleShape:    shapeHandlers.toggleActive,
  reorderShapes:  shapeHandlers.reorder,
  setShapeIncompat: setIncompat(SoapShape, 'Shape'),

  // Colors
  getColors:      colorHandlers.getAll,
  getColor:       colorHandlers.getOne,
  createColor:    colorHandlers.create,
  updateColor:    colorHandlers.update,
  deleteColor:    colorHandlers.remove,
  toggleColor:    colorHandlers.toggleActive,
  reorderColors:  colorHandlers.reorder,
  setColorIncompat: setIncompat(SoapColor, 'Color'),

  // Ingredients (+ existing type: essential_oil / fragrance = "oils")
  getIngredients:           ingredientHandlers.getAll,
  getIngredient:            ingredientHandlers.getOne,
  createIngredient:         ingredientHandlers.create,
  updateIngredient:         ingredientHandlers.update,
  deleteIngredient:         ingredientHandlers.remove,
  toggleIngredient:         ingredientHandlers.toggleActive,
  reorderIngredients:       ingredientHandlers.reorder,
  setIngredientIncompat:    setIncompat(Ingredient, 'Ingredient'),
};
