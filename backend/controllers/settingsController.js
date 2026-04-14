const asyncHandler = require('express-async-handler');
const Settings = require('../models/Settings');

// @desc    Get site settings
// @route   GET /api/settings
const getSettings = asyncHandler(async (req, res) => {
  let settings = await Settings.findOne();

  if (!settings) {
    settings = await Settings.create({});
  }

  res.json({ success: true, settings });
});

// @desc    Admin: Update site settings
// @route   PUT /api/settings
const updateSettings = asyncHandler(async (req, res) => {
  let settings = await Settings.findOne();

  if (!settings) {
    settings = await Settings.create(req.body);
  } else {
    settings.heroStats = req.body.heroStats || settings.heroStats;
    settings.aboutUs = req.body.aboutUs || settings.aboutUs;
    settings.heroImages = req.body.heroImages || settings.heroImages;
    settings.branding = req.body.branding || settings.branding;
    settings.categories = req.body.categories || settings.categories;
    settings.skinTags = req.body.skinTags || settings.skinTags;
    settings.skinTypes = req.body.skinTypes || settings.skinTypes;
    settings.ageGroups = req.body.ageGroups || settings.ageGroups;
    settings.genders = req.body.genders || settings.genders;
    settings.productCategories = req.body.productCategories || settings.productCategories;
    if (req.body.builderSteps) settings.builderSteps = req.body.builderSteps;
    await settings.save();
  }

  res.json({ success: true, settings });
});

module.exports = { getSettings, updateSettings };
