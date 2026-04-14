const express = require('express');
const router = express.Router();
const { getProducts, getProduct, addReview, createProduct, updateProduct, deleteProduct, getMyReviews, getAllReviews, deleteReview, toggleFeaturedReview, getFeaturedReviews } = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/', getProducts);
router.get('/my-reviews', protect, getMyReviews);
router.get('/reviews', protect, adminOnly, getAllReviews);
router.get('/reviews/featured', getFeaturedReviews);
router.get('/:id', getProduct);
router.post('/:id/review', protect, addReview);
router.post('/', protect, adminOnly, createProduct);
router.put('/:id', protect, adminOnly, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);
router.put('/:productId/review/:reviewId/feature', protect, adminOnly, toggleFeaturedReview);
router.delete('/:productId/review/:reviewId', protect, adminOnly, deleteReview);

module.exports = router;
