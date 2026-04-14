import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCheck } from 'react-icons/fi';
import { orderAPI, paymentAPI } from '../../services/api';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

const CheckoutPage = () => {
  const { cart, cartSubtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=address, 2=payment
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [address, setAddress] = useState({ fullName: '', phone: '', street: '', city: '', state: '', pincode: '' });
  const [agreedToPolicy, setAgreedToPolicy] = useState(false);

  const shippingPrice = cartSubtotal > 499 ? 0 : 50;
  const taxPrice = Math.round(cartSubtotal * 0.05);
  const total = cartSubtotal + shippingPrice + taxPrice;

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    const required = ['fullName', 'phone', 'street', 'city', 'state', 'pincode'];
    for (const field of required) {
      if (!address[field]) { toast.error(`Please fill in ${field}`); return; }
    }
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      // Create order
      const orderRes = await orderAPI.create({
        shippingAddress: address,
        paymentMethod,
      });
      const order = orderRes.data.order;

      if (paymentMethod === 'cod') {
        await paymentAPI.cod({ orderId: order._id });
        clearCart();
        navigate(`/order-success/${order._id}`);
      } else if (paymentMethod === 'razorpay') {
        const razorRes = await paymentAPI.createRazorpay({ orderId: order._id });
        // Dummy payment flow (in production, open Razorpay modal)
        toast.success('Simulating payment...');
        await new Promise(r => setTimeout(r, 1500));
        await paymentAPI.verify({
          orderId: order._id,
          razorpay_order_id: razorRes.data.razorpayOrder.id,
          razorpay_payment_id: `pay_demo_${Date.now()}`,
          razorpay_signature: 'dummy_signature',
        });
        clearCart();
        navigate(`/order-success/${order._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 pb-20 min-h-screen bg-gray-50">
      <div className="page-container max-w-4xl">
        <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

        {/* Steps */}
        <div className="flex items-center gap-3 mb-10">
          {[{ n: 1, label: 'Delivery Address' }, { n: 2, label: 'Payment' }].map(({ n, label }) => (
            <React.Fragment key={n}>
              <div className={`flex items-center gap-2 ${step >= n ? 'text-rose-500' : 'text-gray-400'}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold ${step > n ? 'bg-rose-500 text-white' : step === n ? 'border-2 border-rose-500' : 'border-2 border-gray-300'}`}>
                  {step > n ? <FiCheck size={12} /> : n}
                </div>
                <span className="text-sm font-medium">{label}</span>
              </div>
              {n < 2 && <div className={`flex-1 h-0.5 ${step > 1 ? 'bg-rose-300' : 'bg-gray-200'}`} />}
            </React.Fragment>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Form */}
          <div className="md:col-span-2">
            {step === 1 && (
              <motion.form initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                onSubmit={handleAddressSubmit} className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="font-display font-semibold text-xl mb-5">Delivery Address</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                    <input value={address.fullName} onChange={e => setAddress(p => ({ ...p, fullName: e.target.value }))}
                      className="input-field" placeholder="Your full name" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                    <input value={address.phone} onChange={e => setAddress(p => ({ ...p, phone: e.target.value }))}
                      className="input-field" placeholder="10-digit phone" required />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Street Address *</label>
                    <input value={address.street} onChange={e => setAddress(p => ({ ...p, street: e.target.value }))}
                      className="input-field" placeholder="House no., street, area" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                    <input value={address.city} onChange={e => setAddress(p => ({ ...p, city: e.target.value }))}
                      className="input-field" placeholder="City" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
                    <input value={address.state} onChange={e => setAddress(p => ({ ...p, state: e.target.value }))}
                      className="input-field" placeholder="State" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">PIN Code *</label>
                    <input value={address.pincode} onChange={e => setAddress(p => ({ ...p, pincode: e.target.value }))}
                      className="input-field" placeholder="6-digit PIN" required />
                  </div>
                </div>
                <button type="submit" className="btn-primary w-full mt-6">Continue to Payment</button>
              </motion.form>
            )}

            {step === 2 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="font-display font-semibold text-xl mb-5">Payment Method</h2>
                <div className="space-y-3 mb-6">
                  {[
                    { id: 'cod', label: 'Cash on Delivery', icon: '💵', sub: 'Pay when you receive your order' },
                    { id: 'razorpay', label: 'Razorpay (UPI / Card / NetBanking)', icon: '💳', sub: 'Secure online payment' },
                  ].map(opt => (
                    <label key={opt.id} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      paymentMethod === opt.id ? 'border-rose-400 bg-rose-50' : 'border-gray-100 hover:border-rose-200'
                    }`}>
                      <input type="radio" name="payment" value={opt.id}
                        checked={paymentMethod === opt.id}
                        onChange={() => setPaymentMethod(opt.id)}
                        className="accent-rose-500" />
                      <span className="text-xl">{opt.icon}</span>
                      <div>
                        <div className="font-semibold text-gray-800">{opt.label}</div>
                        <div className="text-xs text-gray-400">{opt.sub}</div>
                      </div>
                    </label>
                  ))}
                </div>

                {/* Address summary */}
                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-semibold text-gray-800 text-sm">{address.fullName}</div>
                      <div className="text-xs text-gray-500 mt-1">{address.street}, {address.city}, {address.state} - {address.pincode}</div>
                      <div className="text-xs text-gray-500">{address.phone}</div>
                    </div>
                    <button onClick={() => setStep(1)} className="text-xs text-rose-500 hover:underline">Edit</button>
                  </div>
                </div>

                <div className="flex items-start gap-2 mb-6 bg-rose-50/50 p-3 rounded-xl border border-rose-100">
                  <input type="checkbox" id="policy" checked={agreedToPolicy} onChange={e => setAgreedToPolicy(e.target.checked)} className="mt-0.5 w-4 h-4 text-rose-500 rounded border-gray-300 focus:ring-rose-500 cursor-pointer" />
                  <label htmlFor="policy" className="text-xs text-gray-600 leading-relaxed cursor-pointer">
                    I agree to Khushi Enterprise's <span onClick={() => window.open('/policy', '_blank')} className="text-rose-500 hover:underline">Terms of Service, Privacy Policy, and Return Policy</span>.
                  </label>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setStep(1)} className="btn-outline flex-1">Back</button>
                  <button onClick={handlePlaceOrder} disabled={loading || !agreedToPolicy} className="btn-primary flex-1 flex items-center justify-center gap-2">
                    {loading ? (
                      <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processing...</>
                    ) : (
                      `Place Order · ₹${total}`
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <h3 className="font-display font-semibold mb-4">Order Summary</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto mb-4">
                {cart?.items?.map(item => (
                  <div key={item._id} className="flex justify-between text-sm text-gray-600">
                    <span className="truncate mr-2 flex-1">{item.name} × {item.quantity}</span>
                    <span className="font-medium">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
              <hr className="border-gray-100 mb-3" />
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>₹{cartSubtotal}</span></div>
                <div className="flex justify-between text-gray-500"><span>Shipping</span><span>{shippingPrice === 0 ? 'FREE' : `₹${shippingPrice}`}</span></div>
                <div className="flex justify-between text-gray-500"><span>GST</span><span>₹{taxPrice}</span></div>
                <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-100">
                  <span>Total</span><span>₹{total}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
