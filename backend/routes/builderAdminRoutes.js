const express = require('express');
const router  = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const {
  getBases, getBase, createBase, updateBase, deleteBase, toggleBase, reorderBases, setBaseIncompat,
  getShapes, getShape, createShape, updateShape, deleteShape, toggleShape, reorderShapes, setShapeIncompat,
  getColors, getColor, createColor, updateColor, deleteColor, toggleColor, reorderColors, setColorIncompat,
  getIngredients, getIngredient, createIngredient, updateIngredient, deleteIngredient,
  toggleIngredient, reorderIngredients, setIngredientIncompat,
} = require('../controllers/builderAdminController');

// All routes are admin-only
router.use(protect, adminOnly);

// ── Soap Bases ──────────────────────────────────────────────────────────────
router.get   ('/bases',              getBases);
router.post  ('/bases',              createBase);
router.post  ('/bases/reorder',      reorderBases);
router.get   ('/bases/:id',          getBase);
router.put   ('/bases/:id',          updateBase);
router.delete('/bases/:id',          deleteBase);
router.patch ('/bases/:id/toggle',   toggleBase);
router.post  ('/bases/:id/incompatible', setBaseIncompat);

// ── Shapes ──────────────────────────────────────────────────────────────────
router.get   ('/shapes',             getShapes);
router.post  ('/shapes',             createShape);
router.post  ('/shapes/reorder',     reorderShapes);
router.get   ('/shapes/:id',         getShape);
router.put   ('/shapes/:id',         updateShape);
router.delete('/shapes/:id',         deleteShape);
router.patch ('/shapes/:id/toggle',  toggleShape);
router.post  ('/shapes/:id/incompatible', setShapeIncompat);

// ── Colors ──────────────────────────────────────────────────────────────────
router.get   ('/colors',             getColors);
router.post  ('/colors',             createColor);
router.post  ('/colors/reorder',     reorderColors);
router.get   ('/colors/:id',         getColor);
router.put   ('/colors/:id',         updateColor);
router.delete('/colors/:id',         deleteColor);
router.patch ('/colors/:id/toggle',  toggleColor);
router.post  ('/colors/:id/incompatible', setColorIncompat);

// ── Ingredients & Oils ──────────────────────────────────────────────────────
router.get   ('/ingredients',                    getIngredients);
router.post  ('/ingredients',                    createIngredient);
router.post  ('/ingredients/reorder',            reorderIngredients);
router.get   ('/ingredients/:id',                getIngredient);
router.put   ('/ingredients/:id',                updateIngredient);
router.delete('/ingredients/:id',                deleteIngredient);
router.patch ('/ingredients/:id/toggle',         toggleIngredient);
router.post  ('/ingredients/:id/incompatible',   setIngredientIncompat);

module.exports = router;
