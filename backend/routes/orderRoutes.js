const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, getMyCustomSoaps, updateCustomSoapName, getOrder, cancelOrder, getAllOrders, updateOrderStatus, updateOrderPaymentStatus, deleteOrder } = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/', protect, createOrder);
router.get('/my', protect, getMyOrders);
router.get('/my-custom-soaps', protect, getMyCustomSoaps);
router.put('/my-custom-soaps/:orderId/:itemId', protect, updateCustomSoapName);
router.get('/:id', protect, getOrder);
router.put('/:id/cancel', protect, cancelOrder);
router.get('/', protect, adminOnly, getAllOrders);
router.put('/:id/status', protect, adminOnly, updateOrderStatus);
router.put('/:id/payment-status', protect, adminOnly, updateOrderPaymentStatus);
router.delete('/:id', protect, adminOnly, deleteOrder);

module.exports = router;
