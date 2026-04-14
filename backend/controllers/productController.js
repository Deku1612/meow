const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');

// @desc    Get all products with filters
// @route   GET /api/products
const getProducts = asyncHandler(async (req, res) => {
  const {
    keyword, category, skinTag, minPrice, maxPrice,
    skinType, gender, sort, page = 1, limit = 12, featured,
  } = req.query;

  const query = { isAvailable: true };

  // Search by keyword
  if (keyword) {
    query.$or = [
      { name: { $regex: keyword, $options: 'i' } },
      { description: { $regex: keyword, $options: 'i' } },
      { ingredients: { $in: [new RegExp(keyword, 'i')] } },
    ];
  }

  if (category) query.category = category;
  if (skinTag) query.skinTags = { $in: skinTag.split(',') };
  if (skinType) query.skinType = { $in: [skinType, 'all'] };
  if (gender) query.gender = { $in: [gender, 'unisex'] };
  if (featured === 'true') query.isFeatured = true;

  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  // Sort options
  const sortOptions = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { rating: -1 },
    popular: { numReviews: -1 },
    bestselling: { salesCount: -1 },
  };
  const sortBy = sortOptions[sort] || { createdAt: -1 };

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Product.countDocuments(query);
  const products = await Product.find(query)
    .sort(sortBy)
    .skip(skip)
    .limit(Number(limit))
    .select('-reviews');

  res.json({
    success: true,
    products,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit)),
    },
  });
});

// @desc    Get single product
// @route   GET /api/products/:id
const getProduct = asyncHandler(async (req, res) => {
  const mongoose = require('mongoose');
  const isValidId = mongoose.Types.ObjectId.isValid(req.params.id);
  
  const query = isValidId 
    ? { $or: [{ _id: req.params.id }, { slug: req.params.id }] }
    : { slug: req.params.id };

  const product = await Product.findOne(query).populate('reviews.user', 'name avatar');

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Get related products
  const related = await Product.find({
    _id: { $ne: product._id },
    $or: [
      { category: product.category },
      { skinTags: { $in: product.skinTags } },
    ],
    isAvailable: true,
  }).limit(4).select('name price images rating numReviews slug');

  res.json({ success: true, product, related });
});

// @desc    Add or update product review
// @route   POST /api/products/:id/review
const addReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Check if user has received & paid for this product
  const Order = require('../models/Order');
  const hasPurchased = await Order.exists({
    user: req.user._id,
    'items.product': product._id,
    status: 'delivered',
    isPaid: true
  });

  if (!hasPurchased && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You can only review products that have been delivered and paid for.');
  }

  const existingReview = product.reviews.find(
    (r) => r.user.toString() === req.user._id.toString()
  );

  if (existingReview) {
    existingReview.rating = Number(rating);
    existingReview.comment = comment;
  } else {
    product.reviews.push({
      user: req.user._id,
      name: req.user.name,
      rating: Number(rating),
      comment,
    });
  }

  product.calcAverageRating();
  await product.save();

  res.status(201).json({ success: true, message: existingReview ? 'Review updated' : 'Review added' });
});

// @desc    Get user's authored reviews
// @route   GET /api/products/my-reviews
const getMyReviews = asyncHandler(async (req, res) => {
  const products = await Product.aggregate([
    { $match: { 'reviews.user': req.user._id } },
    { $unwind: '$reviews' },
    { $match: { 'reviews.user': req.user._id } },
    { $project: {
        _id: 0,
        product: '$_id',
        productName: '$name',
        productImage: { $arrayElemAt: ['$images.url', 0] },
        productSlug: '$slug',
        reviewId: '$reviews._id',
        rating: '$reviews.rating',
        comment: '$reviews.comment',
        createdAt: '$reviews.createdAt',
      }
    },
    { $sort: { createdAt: -1 } }
  ]);
  res.json({ success: true, reviews: products });
});

// @desc    Admin: get all reviews across all products
// @route   GET /api/products/reviews/all
const getAllReviews = asyncHandler(async (req, res) => {
  const reviews = await Product.aggregate([
    { $unwind: '$reviews' },
    { $project: {
        _id: 0,
        product: '$_id',
        productName: '$name',
        reviewId: '$reviews._id',
        user: '$reviews.user',
        userName: '$reviews.name',
        rating: '$reviews.rating',
        comment: '$reviews.comment',
        isFeatured: '$reviews.isFeatured',
        createdAt: '$reviews.createdAt',
      }
    },
    { $sort: { createdAt: -1 } }
  ]);
  res.json({ success: true, reviews });
});

// @desc    Admin: Delete review
// @route   DELETE /api/products/:productId/review/:reviewId
const deleteReview = asyncHandler(async (req, res) => {
  const { productId, reviewId } = req.params;
  const product = await Product.findById(productId);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  product.reviews = product.reviews.filter(r => r._id.toString() !== reviewId.toString());
  product.calcAverageRating();
  await product.save();

  res.json({ success: true, message: 'Review deleted' });
});

// @desc    Admin: Create product
// @route   POST /api/products
const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json({ success: true, product });
});

// @desc    Admin: Update product
// @route   PUT /api/products/:id
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.json({ success: true, product });
});

// @desc    Admin: Delete product
// @route   DELETE /api/products/:id
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.json({ success: true, message: 'Product deleted' });
});

// @desc    Admin: Toggle featured review
// @route   PUT /api/products/:productId/review/:reviewId/feature
const toggleFeaturedReview = asyncHandler(async (req, res) => {
  const { productId, reviewId } = req.params;
  const product = await Product.findById(productId);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const review = product.reviews.id(reviewId);
  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  review.isFeatured = !review.isFeatured;
  await product.save();

  res.json({ success: true, isFeatured: review.isFeatured, message: 'Review feature status updated' });
});

// @desc    Get featured reviews for homepage
// @route   GET /api/products/reviews/featured
const getFeaturedReviews = asyncHandler(async (req, res) => {
  const reviews = await Product.aggregate([
    { $unwind: '$reviews' },
    { $match: { 'reviews.isFeatured': true } },
    { $project: {
        _id: 0,
        product: '$_id',
        productName: '$name',
        reviewId: '$reviews._id',
        user: '$reviews.user',
        userName: '$reviews.name',
        rating: '$reviews.rating',
        comment: '$reviews.comment',
        createdAt: '$reviews.createdAt',
      }
    },
    { $sort: { createdAt: -1 } },
    { $limit: 3 }
  ]);
  res.json({ success: true, reviews });
});

module.exports = {
  getProducts, getProduct, addReview, createProduct, updateProduct, deleteProduct,
  getMyReviews, getAllReviews, deleteReview, toggleFeaturedReview, getFeaturedReviews
};
