const express = require('express');
const router  = express.Router();
const { getBuilderConfig, getCompatibleIngredients, calculatePrice } = require('../controllers/customSoapController');

router.get ('/config',               getBuilderConfig);
router.get ('/compatible/:baseId',   getCompatibleIngredients);   // :baseId = MongoDB _id
router.post('/calculate-price',      calculatePrice);

module.exports = router;
