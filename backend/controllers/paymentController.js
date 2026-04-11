const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');

// Dummy Razorpay integration (use real keys in production)
const createRazorpayOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // In production: use Razorpay SDK
  // const Razorpay = require('razorpay');
  // const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  // const razorpayOrder = await razorpay.orders.create({ amount: order.totalPrice * 100, currency: 'INR', receipt: order.orderNumber });

  // DUMMY response for development
  const dummyRazorpayOrder = {
    id: `order_dummy_${Date.now()}`,
    amount: order.totalPrice * 100,
    currency: 'INR',
    receipt: order.orderNumber,
  };

  res.json({
    success: true,
    razorpayOrder: dummyRazorpayOrder,
    keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_demo',
  });
});

// @desc    Verify payment and mark order as paid
// @route   POST /api/payment/verify
const verifyPayment = asyncHandler(async (req, res) => {
  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // In production: verify signature using crypto
  // const crypto = require('crypto');
  // const body = razorpay_order_id + '|' + razorpay_payment_id;
  // const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(body).digest('hex');
  // if (expectedSignature !== razorpay_signature) { throw new Error('Payment verification failed'); }

  // DUMMY: Mark as paid
  order.isPaid = true;
  order.paidAt = new Date();
  order.paymentResult = {
    id: razorpay_payment_id || `pay_dummy_${Date.now()}`,
    status: 'captured',
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  };
  order.status = 'confirmed';
  order.statusHistory.push({ status: 'confirmed', note: 'Payment received' });
  await order.save();

  res.json({ success: true, message: 'Payment verified', order });
});

// @desc    COD - just mark as confirmed
// @route   POST /api/payment/cod
const codPayment = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  order.status = 'confirmed';
  order.statusHistory.push({ status: 'confirmed', note: 'COD order confirmed' });
  await order.save();

  res.json({ success: true, message: 'Order confirmed with COD', order });
});

module.exports = { createRazorpayOrder, verifyPayment, codPayment };
