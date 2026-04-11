const express = require('express');
const router = express.Router();
const { register, verifyOTP, login, forgotPassword, resetPassword, resendOTP, getMe, updateProfile, toggleWishlist } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/verify-otp', verifyOTP);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/resend-otp', resendOTP);
router.get('/me', protect, getMe);
router.put('/update-profile', protect, updateProfile);
router.post('/wishlist/:productId', protect, toggleWishlist);

module.exports = router;
