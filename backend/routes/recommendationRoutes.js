const express = require('express');
const router = express.Router();
const { getRecommendations, getRecommendationOptions } = require('../controllers/recommendationController');

router.get('/options', getRecommendationOptions);
router.post('/', getRecommendations);

module.exports = router;
