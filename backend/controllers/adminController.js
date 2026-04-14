const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

// @desc    Get dashboard stats
// @route   GET /api/admin/dashboard
const getDashboard = asyncHandler(async (req, res) => {
  const { filter = '30', customStart, customEnd } = req.query;

  let start = new Date();
  start.setHours(0, 0, 0, 0);
  let end = new Date();
  end.setHours(23, 59, 59, 999);

  if (filter === '7') {
    start.setDate(start.getDate() - 6);
  } else if (filter === '15') {
    start.setDate(start.getDate() - 14);
  } else if (filter === 'custom' && customStart && customEnd) {
    start = new Date(customStart);
    start.setHours(0, 0, 0, 0);
    end = new Date(customEnd);
    end.setHours(23, 59, 59, 999);
  } else {
    // Default 30 days
    start.setDate(start.getDate() - 29);
  }

  // Independent Filter for Orders Graph
  let ordersStart = new Date(start);
  let ordersEnd = new Date(end);
  const { ordersFilter, ordersCustomStart, ordersCustomEnd } = req.query;

  if (ordersFilter) {
    ordersStart = new Date();
    ordersStart.setHours(0, 0, 0, 0);
    ordersEnd = new Date();
    ordersEnd.setHours(23, 59, 59, 999);

    if (ordersFilter === '7') {
      ordersStart.setDate(ordersStart.getDate() - 6);
    } else if (ordersFilter === '15') {
      ordersStart.setDate(ordersStart.getDate() - 14);
    } else if (ordersFilter === 'custom' && ordersCustomStart && ordersCustomEnd) {
      ordersStart = new Date(ordersCustomStart);
      ordersStart.setHours(0, 0, 0, 0);
      ordersEnd = new Date(ordersCustomEnd);
      ordersEnd.setHours(23, 59, 59, 999);
    } else if (ordersFilter === '30') {
      ordersStart.setDate(ordersStart.getDate() - 29);
    }
  }
  const [
    totalUsers,
    totalProducts,
    totalOrders,
    recentOrders,
    revenueData,
    lowStockProducts,
    pendingRefunds,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Product.countDocuments(),
    Order.countDocuments({ createdAt: { $gte: start, $lte: end } }),
    Order.find({ createdAt: { $gte: start, $lte: end } }).sort({ createdAt: -1 }).limit(5).populate('user', 'name email'),
    Order.aggregate([
      { $match: { isPaid: true, createdAt: { $gte: start, $lte: end } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),
    Product.find({ stock: { $lte: 10 } }).select('name stock images').limit(10).sort({ stock: 1 }),
    Order.find({ status: 'cancelled', isPaid: true }).select('orderNumber totalPrice user createdAt').populate('user', 'name').sort({ createdAt: -1 })
  ]);

  const ordersByStatus = await Order.aggregate([
    { $match: { createdAt: { $gte: start, $lte: end } } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const monthlySales = await Order.aggregate([
    { $match: { isPaid: true, createdAt: { $gte: start, $lte: end } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$totalPrice' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const monthlyOrdersGraph = await Order.aggregate([
    { $match: { status: { $ne: 'cancelled' }, createdAt: { $gte: ordersStart, $lte: ordersEnd } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const validTotalOrders = monthlyOrdersGraph.reduce((acc, curr) => acc + curr.count, 0);

  res.json({
    success: true,
    stats: {
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue: revenueData[0]?.total || 0,
    },
    recentOrders,
    ordersByStatus,
    monthlySales,
    monthlyOrdersGraph,
    validTotalOrders,
    dateRange: { start, end },
    ordersDateRange: { start: ordersStart, end: ordersEnd },
    lowStockProducts,
    pendingRefunds,
  });
});

// @desc    Get all users
// @route   GET /api/admin/users
const getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search } = req.query;
  const query = { role: 'user' };
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = await User.countDocuments(query);
  const users = await User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit));

  res.json({ success: true, users, pagination: { total, page: Number(page) } });
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  if (user.role === 'admin') {
    res.status(400);
    throw new Error('Cannot delete admin');
  }
  await user.deleteOne();
  res.json({ success: true, message: 'User deleted' });
});

// @desc    Admin: Export Orders CSV
// @route   GET /api/admin/reports/orders
const getOrdersReport = asyncHandler(async (req, res) => {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  
  const headers = ['Order ID', 'Order Number', 'Date', 'Customer Name', 'Customer Email', 'Status', 'Payment Status', 'Total Amount', 'Items Count'];
  const rows = orders.map(o => [
    o._id,
    o.orderNumber,
    new Date(o.createdAt).toLocaleDateString('en-IN'),
    o.user ? `"${o.user.name}"` : '"N/A"',
    o.user ? `"${o.user.email}"` : '"N/A"',
    o.status,
    o.isPaid ? 'Paid' : 'Unpaid',
    o.totalPrice,
    o.items?.length || 0
  ]);
  
  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  res.header('Content-Type', 'text/csv');
  res.attachment('orders_report.csv');
  res.send(csv);
});

// @desc    Admin: Export Products CSV
// @route   GET /api/admin/reports/products
const getProductsReport = asyncHandler(async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  
  const headers = ['Product ID', 'Name', 'Category', 'Price', 'Stock', 'Sales Count', 'Is Available'];
  const rows = products.map(p => [
    p._id,
    `"${p.name}"`,
    p.category,
    p.price,
    p.stock,
    p.salesCount,
    p.isAvailable ? 'Yes' : 'No'
  ]);
  
  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  res.header('Content-Type', 'text/csv');
  res.attachment('products_report.csv');
  res.send(csv);
});

// @desc    Admin: Export Users CSV
// @route   GET /api/admin/reports/users
const getUsersReport = asyncHandler(async (req, res) => {
  const users = await User.find({ role: 'user' }).sort({ createdAt: -1 });
  
  const headers = ['User ID', 'Name', 'Email', 'Joined Date'];
  const rows = users.map(u => [
    u._id,
    `"${u.name}"`,
    `"${u.email}"`,
    new Date(u.createdAt).toLocaleDateString('en-IN')
  ]);
  
  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  res.header('Content-Type', 'text/csv');
  res.attachment('users_report.csv');
  res.send(csv);
});

module.exports = { getDashboard, getAllUsers, deleteUser, getOrdersReport, getProductsReport, getUsersReport };
