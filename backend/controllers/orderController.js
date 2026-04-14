const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Message = require('../models/Message');

// @desc    Create order
// @route   POST /api/orders
const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod, notes } = req.body;

  const cart = await Cart.findOne({ user: req.user._id })
    .populate('items.product', 'name price images stock isAvailable');

  if (!cart || cart.items.length === 0) {
    res.status(400);
    throw new Error('Cart is empty');
  }

  // Validate stock for regular products
  for (const item of cart.items) {
    if (!item.isCustom && item.product) {
      if (!item.product.isAvailable) {
        throw new Error(`${item.product.name} is not available`);
      }
      if (item.product.stock < item.quantity) {
        throw new Error(`Insufficient stock for ${item.product.name}`);
      }
    }
  }

  const itemsPrice = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingPrice = itemsPrice > 499 ? 0 : 50;
  const taxPrice = Math.round(itemsPrice * 0.05);
  const totalPrice = itemsPrice + shippingPrice + taxPrice;

  const orderItems = cart.items.map((item) => ({
    product: item.isCustom ? undefined : item.product?._id,
    isCustom: item.isCustom,
    customSoapConfig: item.customSoapConfig,
    name: item.name,
    image: item.image,
    price: item.price,
    quantity: item.quantity,
  }));

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
    notes,
    statusHistory: [{ status: 'pending', note: 'Order placed' }],
  });

  // Update product stock and sales count
  for (const item of cart.items) {
    if (!item.isCustom && item.product) {
      await Product.findByIdAndUpdate(item.product._id, {
        $inc: { stock: -item.quantity, salesCount: item.quantity },
      });
    }
  }

  // Clear cart
  cart.items = [];
  cart.coupon = undefined;
  await cart.save();

  res.status(201).json({ success: true, order });
});

// @desc    Get my orders
// @route   GET /api/orders/my
const getMyOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const total = await Order.countDocuments({ user: req.user._id });
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.json({
    success: true,
    orders,
    pagination: { page: Number(page), total, pages: Math.ceil(total / Number(limit)) },
  });
});

// @desc    Get unique custom soaps ordered by user
// @route   GET /api/orders/my-custom-soaps
const getMyCustomSoaps = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id, 'items.isCustom': true })
    .sort({ createdAt: -1 });

  const customSoapsList = [];
  const seenSignatures = new Set();

  orders.forEach(order => {
    order.items.forEach(item => {
      if (item.isCustom && item.customSoapConfig) {
        // Create a unique fingerprint for this specific config to avoid duplicates
        const sig = JSON.stringify({
          base: item.customSoapConfig.base,
          ingredients: [...(item.customSoapConfig.ingredients || [])].sort(),
          oils: [...(item.customSoapConfig.essentialOils || [])].sort(),
          color: item.customSoapConfig.color,
          shape: item.customSoapConfig.shape
        });

        if (!seenSignatures.has(sig)) {
          seenSignatures.add(sig);
          customSoapsList.push({
            _id: item._id, // Just for unique react keys
            orderId: order._id,
            orderedAt: order.createdAt,
            ...item.customSoapConfig
          });
        }
      }
    });
  });

  res.json({ success: true, customSoaps: customSoapsList });
});

// @desc    Update custom soap name explicitly
// @route   PUT /api/orders/my-custom-soaps/:orderId/:itemId
const updateCustomSoapName = asyncHandler(async (req, res) => {
  const { orderId, itemId } = req.params;
  const { recipeName } = req.body;

  const order = await Order.findOne({ _id: orderId, user: req.user._id });
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const item = order.items.id(itemId);
  if (!item || !item.isCustom) {
    res.status(404);
    throw new Error('Custom soap item not found');
  }

  if (!item.customSoapConfig) {
    item.customSoapConfig = {};
  }
  
  item.customSoapConfig.recipeName = recipeName;
  // Also update the item name for consistency
  if (recipeName) {
    item.name = recipeName;
  }
  
  await order.save();
  res.json({ success: true, recipeName });
});

// @desc    Get single order
// @route   GET /api/orders/:id
const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone');

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // Only owner or admin can view
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized');
  }

  res.json({ success: true, order });
});

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized');
  }

  if (!['pending', 'confirmed'].includes(order.status)) {
    res.status(400);
    throw new Error('Order cannot be cancelled at this stage');
  }

  order.status = 'cancelled';
  order.statusHistory.push({ status: 'cancelled', note: req.body.reason || 'Cancelled by customer' });
  await order.save();

  if (order.isPaid) {
    await Message.create({
      user: order.user,
      subject: `Refund Initiated for Order #${order._id.toString().slice(-6).toUpperCase()}`,
      body: `Your order #${order._id.toString().slice(-6).toUpperCase()} has been successfully cancelled. Since you had already paid for this order, your refund process has been initiated. You will receive your full refund within 7 working days.\n\nIf you have any questions, please contact our support team.`,
      type: 'order_update'
    });
  }

  // Restore stock and decrement salesCount
  for (const item of order.items) {
    if (!item.isCustom && item.product) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity, salesCount: -item.quantity } });
    }
  }

  res.json({ success: true, message: 'Order cancelled', order });
});

// @desc    Admin: Get all orders
// @route   GET /api/orders
const getAllOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, search, user, date, isPaid } = req.query;
  const query = {};
  
  if (status) {
    query.status = status;
  }
  
  if (isPaid !== undefined) {
    query.isPaid = isPaid === 'true';
  }
  
  if (user) {
    query.user = user;
  }
  
  if (date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    query.createdAt = { $gte: startOfDay, $lte: endOfDay };
  }
  
  if (search) {
    const User = require('../models/User');
    const users = await User.find({
      $or: [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ]
    }).select('_id');
    
    query.$or = [
      { orderNumber: { $regex: search, $options: 'i' } },
      { 'shippingAddress.fullName': { $regex: search, $options: 'i' } },
      { 'shippingAddress.phone': { $regex: search, $options: 'i' } }
    ];
    
    if (users.length > 0) {
      query.$or.push({ user: { $in: users.map(u => u._id) } });
    }
  }

  const skip = (Number(page) - 1) * Number(limit);

  const total = await Order.countDocuments(query);
  const orders = await Order.find(query)
    .populate('user', 'name email phone')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  res.json({ success: true, orders, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } });
});

// @desc    Admin: Update order status
// @route   PUT /api/orders/:id/status
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  order.status = status;
  order.statusHistory.push({ status, note: note || `Status updated to ${status}` });

  if (status === 'delivered') {
    order.deliveredAt = new Date();
  }

  await order.save();
  res.json({ success: true, order });
});

// @desc    Admin: Update order payment status
// @route   PUT /api/orders/:id/payment-status
const updateOrderPaymentStatus = asyncHandler(async (req, res) => {
  const { isPaid } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  order.isPaid = isPaid;
  if (isPaid) {
    order.paidAt = new Date();
  }
  order.statusHistory.push({ status: order.status, note: `Payment status marked as ${isPaid ? 'Paid' : 'Unpaid'}` });

  await order.save();
  res.json({ success: true, order });
});

// @desc    Admin: Delete order
// @route   DELETE /api/orders/:id
const deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  await order.deleteOne();
  res.json({ success: true, message: 'Order removed' });
});

module.exports = { createOrder, getMyOrders, getMyCustomSoaps, updateCustomSoapName, getOrder, cancelOrder, getAllOrders, updateOrderStatus, updateOrderPaymentStatus, deleteOrder };
