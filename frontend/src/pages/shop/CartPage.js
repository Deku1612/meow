import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMinus, FiPlus, FiTrash2, FiShoppingBag, FiArrowRight } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';

const CartPage = () => {
  const { cart, cartSubtotal, updateItem, removeItem } = useCart();
  const navigate = useNavigate();

  const shippingPrice = cartSubtotal > 499 ? 0 : 50;
  const taxPrice = Math.round(cartSubtotal * 0.05);
  const total = cartSubtotal + shippingPrice + taxPrice;

  if (!cart?.items?.length) {
    return (
      <div className="pt-24 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-7xl mb-5">🛒</div>
          <h2 className="font-display text-2xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
          <p className="text-gray-400 mb-8">Looks like you haven't added anything yet</p>
          <Link to="/shop" className="btn-primary inline-flex items-center gap-2">
            <FiShoppingBag size={16} /> Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 min-h-screen">
      <div className="page-container">
        <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">
          Shopping Cart <span className="text-rose-400 text-xl">({cart.items.length} items)</span>
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {cart.items.map((item) => (
                <motion.div key={item._id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100, scale: 0.9 }}
                  className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex gap-4">
                  {/* Image */}
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-rose-50 flex-shrink-0">
                    {item.isCustom ? (
                      <div className="w-full h-full flex items-center justify-center text-3xl">🧼</div>
                    ) : (
                      <img src={item.image || 'https://via.placeholder.com/80'} alt={item.name} className="w-full h-full object-cover" />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 text-sm leading-tight mb-1 line-clamp-2">{item.name}</h3>
                    {item.isCustom && item.customSoapConfig && (
                      <div className="text-xs text-gray-400 space-y-0.5 mb-2">
                        {item.customSoapConfig.base && <p>Base: {item.customSoapConfig.base}</p>}
                        {item.customSoapConfig.color && <p>Color: {item.customSoapConfig.color}</p>}
                        {item.customSoapConfig.shape && <p>Shape: {item.customSoapConfig.shape}</p>}
                        {item.customSoapConfig.isGift && <p className="text-rose-500">🎁 Gift wrapped</p>}
                      </div>
                    )}
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-gray-200 rounded-full overflow-hidden">
                        <button onClick={() => updateItem(item._id, item.quantity - 1)}
                          className="w-7 h-7 flex items-center justify-center hover:bg-rose-50 text-gray-600">
                          <FiMinus size={12} />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                        <button onClick={() => updateItem(item._id, item.quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center hover:bg-rose-50 text-gray-600">
                          <FiPlus size={12} />
                        </button>
                      </div>
                      <span className="font-bold text-gray-900">₹{item.price * item.quantity}</span>
                    </div>
                  </div>

                  {/* Delete */}
                  <button onClick={() => removeItem(item._id)}
                    className="text-gray-300 hover:text-red-400 transition-colors self-start">
                    <FiTrash2 size={16} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 sticky top-28">
              <h3 className="font-display font-semibold text-gray-900 text-lg mb-5">Order Summary</h3>
              <div className="space-y-3 text-sm mb-5">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{cartSubtotal}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className={shippingPrice === 0 ? 'text-green-600 font-medium' : ''}>
                    {shippingPrice === 0 ? 'FREE' : `₹${shippingPrice}`}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>GST (5%)</span>
                  <span>₹{taxPrice}</span>
                </div>
                <div className="border-t border-gray-100 pt-3 flex justify-between font-bold text-gray-900 text-base">
                  <span>Total</span>
                  <span>₹{total}</span>
                </div>
              </div>

              {cartSubtotal < 499 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-700 mb-4">
                  Add ₹{499 - cartSubtotal} more for <strong>FREE shipping</strong>! 🎉
                </div>
              )}

              <button onClick={() => navigate('/checkout')} className="btn-primary w-full flex items-center justify-center gap-2 text-base py-3.5">
                Proceed to Checkout <FiArrowRight size={16} />
              </button>
              <Link to="/shop" className="block text-center text-sm text-gray-400 hover:text-rose-500 mt-3 transition-colors">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
