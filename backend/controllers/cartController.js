const asyncHandler = require('express-async-handler');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// @desc    Get cart
// @route   GET /api/cart
const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id })
    .populate('items.product', 'name price images stock isAvailable');

  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  res.json({ success: true, cart });
});

// @desc    Add to cart
// @route   POST /api/cart/add
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1, isCustom = false, customSoapConfig } = req.body;

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  if (isCustom && customSoapConfig) {
    // Custom soap - always add as new item
    const price = customSoapConfig.basePrice || 299;
    cart.items.push({
      isCustom: true,
      customSoapConfig,
      name: `Custom Soap (${customSoapConfig.base})`,
      image: '/images/custom-soap.jpg',
      price,
      quantity,
    });
  } else {
    // Regular product
    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    if (!product.isAvailable) {
      res.status(400);
      throw new Error('Product is not available');
    }
    if (product.stock < quantity) {
      res.status(400);
      throw new Error('Insufficient stock');
    }

    const existingItem = cart.items.find(
      (i) => !i.isCustom && i.product?.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        product: productId,
        name: product.name,
        image: product.images[0]?.url || '',
        price: product.discountPrice > 0 ? product.discountPrice : product.price,
        quantity,
      });
    }
  }

  await cart.save();
  res.json({ success: true, message: 'Added to cart', cart });
});

// @desc    Update cart item quantity
// @route   PUT /api/cart/:itemId
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  const item = cart.items.id(req.params.itemId);
  if (!item) {
    res.status(404);
    throw new Error('Item not found in cart');
  }

  if (quantity <= 0) {
    cart.items.pull(req.params.itemId);
  } else {
    item.quantity = quantity;
  }

  await cart.save();
  res.json({ success: true, cart });
});

// @desc    Remove from cart
// @route   DELETE /api/cart/:itemId
const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  cart.items.pull(req.params.itemId);
  await cart.save();
  res.json({ success: true, message: 'Item removed', cart });
});

// @desc    Clear cart
// @route   DELETE /api/cart
const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = [];
    await cart.save();
  }
  res.json({ success: true, message: 'Cart cleared' });
});

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
