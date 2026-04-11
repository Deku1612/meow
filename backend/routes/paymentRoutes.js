const express = require('express');
const router = express.Router();
const { createRazorpayOrder, verifyPayment, codPayment } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.post('/create-order', createRazorpayOrder);
router.post('/verify', verifyPayment);
router.post('/cod', codPayment);

module.exports = router;
