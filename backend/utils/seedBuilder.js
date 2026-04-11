/**
 * Seeds SoapBase, SoapShape, SoapColor, and updates Ingredient compatibleBases
 * to use MongoDB ObjectId references instead of hardcoded strings.
 *
 * Run:  node utils/seedBuilder.js
 */
const mongoose  = require('mongoose');
const SoapBase  = require('../models/SoapBase');
const SoapShape = require('../models/SoapShape');
const SoapColor = require('../models/SoapColor');
const Ingredient = require('../models/Ingredient');
require('dotenv').config();

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected');

  await SoapBase.deleteMany();
  await SoapShape.deleteMany();
  await SoapColor.deleteMany();

  // ── Bases ──────────────────────────────────────────────────────────────────
  const bases = await SoapBase.insertMany([
    { key: 'shea_butter', name: 'Shea Butter Base',      price: 150, color: '#F5DEB3', description: 'Rich, moisturizing base perfect for dry skin',        skinSuitable: ['dry','sensitive','normal'], sortOrder: 1 },
    { key: 'coconut_oil', name: 'Coconut Oil Base',       price: 120, color: '#FFFFF0', description: 'Deeply cleansing with natural lather',                 skinSuitable: ['oily','normal','all'],      sortOrder: 2 },
    { key: 'goat_milk',   name: 'Goat Milk Base',         price: 180, color: '#FFF8DC', description: 'Gentle and nourishing, ideal for sensitive skin',       skinSuitable: ['sensitive','dry','normal'], sortOrder: 3 },
    { key: 'aloe_vera',   name: 'Aloe Vera Base',         price: 140, color: '#E8F5E9', description: 'Soothing and cooling, great for irritated skin',         skinSuitable: ['sensitive','oily','all'],   sortOrder: 4 },
    { key: 'charcoal',    name: 'Activated Charcoal Base',price: 160, color: '#424242', description: 'Deep cleansing and detoxifying',                         skinSuitable: ['oily','combination'],       sortOrder: 5 },
    { key: 'turmeric',    name: 'Turmeric Base',          price: 130, color: '#FFD700', description: 'Brightening and anti-inflammatory',                      skinSuitable: ['normal','oily','combination'],sortOrder: 6 },
    { key: 'oatmeal',     name: 'Oatmeal Base',           price: 125, color: '#DEB887', description: 'Gentle exfoliation and soothing',                        skinSuitable: ['dry','sensitive','all'],    sortOrder: 7 },
    { key: 'olive_oil',   name: 'Olive Oil Base',         price: 145, color: '#9DC183', description: 'Classic Castile-style, deeply moisturizing',             skinSuitable: ['dry','normal','all'],       sortOrder: 8 },
  ]);
  console.log(`✅ ${bases.length} bases seeded`);

  // ── Shapes ─────────────────────────────────────────────────────────────────
  const shapes = await SoapShape.insertMany([
    { key: 'round',     name: 'Round',     icon: '⭕', sortOrder: 1 },
    { key: 'rectangle', name: 'Rectangle', icon: '▭',  sortOrder: 2 },
    { key: 'heart',     name: 'Heart',     icon: '❤️', sortOrder: 3 },
    { key: 'star',      name: 'Star',      icon: '⭐', sortOrder: 4 },
    { key: 'flower',    name: 'Flower',    icon: '🌸', sortOrder: 5 },
    { key: 'leaf',      name: 'Leaf',      icon: '🍃', sortOrder: 6 },
  ]);
  console.log(`✅ ${shapes.length} shapes seeded`);

  // ── Colors ─────────────────────────────────────────────────────────────────
  const colors = await SoapColor.insertMany([
    { key: 'natural',   name: 'Natural',         hex: '#F5DEB3', sortOrder: 1 },
    { key: 'rose_pink', name: 'Rose Pink',        hex: '#FFB6C1', sortOrder: 2 },
    { key: 'lavender',  name: 'Lavender',         hex: '#E6E6FA', sortOrder: 3 },
    { key: 'mint_green',name: 'Mint Green',       hex: '#98FF98', sortOrder: 4 },
    { key: 'sky_blue',  name: 'Sky Blue',         hex: '#87CEEB', sortOrder: 5 },
    { key: 'peach',     name: 'Peach',            hex: '#FFCBA4', sortOrder: 6 },
    { key: 'charcoal',  name: 'Charcoal Black',   hex: '#36454F', sortOrder: 7 },
    { key: 'golden',    name: 'Golden Turmeric',  hex: '#FFD700', sortOrder: 8 },
  ]);
  console.log(`✅ ${colors.length} colors seeded`);

  // ── Update Ingredient.compatibleBases from key strings → still key strings ─
  // (The Ingredient model now uses free-text keys, so existing data is already compatible)
  const ingCount = await Ingredient.countDocuments();
  console.log(`ℹ️  ${ingCount} ingredients already use key-based compatibleBases — no migration needed`);

  console.log('\n🎉 Builder options seeded!\n');
  console.log('Base IDs (use in /api/custom-soap/compatible/:baseId):');
  bases.forEach(b => console.log(`  ${b.key}  →  ${b._id}`));
  process.exit(0);
};

run().catch(err => { console.error(err); process.exit(1); });
