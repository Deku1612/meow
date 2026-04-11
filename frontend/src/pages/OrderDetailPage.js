// OrderDetailPage.js
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { orderAPI } from '../services/api';
import toast from 'react-hot-toast';

const STATUS_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

const OrderDetailPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getOne(id).then(res => setOrder(res.data.order)).finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await orderAPI.cancel(id, { reason: 'Customer requested' });
      setOrder(prev => ({ ...prev, status: 'cancelled' }));
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel');
    }
  };

  if (loading) return <div className="pt-24 flex items-center justify-center min-h-screen"><div className="w-8 h-8 border-4 border-rose-300 border-t-rose-500 rounded-full animate-spin" /></div>;
  if (!order) return <div className="pt-24 text-center py-20">Order not found</div>;

  const statusIdx = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="pt-24 pb-20 min-h-screen bg-gray-50">
      <div className="page-container max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-2xl font-bold text-gray-900">Order #{order.orderNumber}</h1>
            <p className="text-gray-400 text-sm mt-1">{new Date(order.createdAt).toLocaleString('en-IN')}</p>
          </div>
          <Link to="/orders" className="text-sm text-rose-500 hover:underline">← All Orders</Link>
        </div>

        {/* Status tracker */}
        {order.status !== 'cancelled' && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
            <h3 className="font-semibold text-gray-800 mb-5">Order Status</h3>
            <div className="flex items-center">
              {STATUS_STEPS.map((s, i) => (
                <React.Fragment key={s}>
                  <div className="flex flex-col items-center gap-1.5">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      i <= statusIdx ? 'bg-rose-500 text-white' : 'bg-gray-200 text-gray-400'
                    }`}>{i < statusIdx ? '✓' : i + 1}</div>
                    <span className="text-xs text-gray-500 capitalize hidden sm:block">{s}</span>
                  </div>
                  {i < STATUS_STEPS.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-1 ${i < statusIdx ? 'bg-rose-500' : 'bg-gray-200'}`} />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}

        {/* Items */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
          <h3 className="font-semibold text-gray-800 mb-4">Items</h3>
          <div className="space-y-3">
            {order.items?.map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center text-xl shrink-0 overflow-hidden">
                  {item.isCustom ? '🧼' : (
                    <Link to={`/shop/${item.product}`}>
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform hover:scale-110" />
                    </Link>
                  )}
                </div>
                <div className="flex-1">
                  {item.isCustom ? (
                    <p className="text-sm font-medium text-gray-800">{item.name}</p>
                  ) : (
                    <Link to={`/shop/${item.product}`} className="text-sm font-medium text-gray-800 hover:text-rose-500 transition-colors uppercase hover:underline">
                      {item.name}
                    </Link>
                  )}
                  <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                </div>
                <span className="font-semibold text-gray-900 text-sm">₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
          <hr className="my-4 border-gray-100" />
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-gray-500"><span>Items</span><span>₹{order.itemsPrice}</span></div>
            <div className="flex justify-between text-gray-500"><span>Shipping</span><span>{order.shippingPrice === 0 ? 'FREE' : `₹${order.shippingPrice}`}</span></div>
            <div className="flex justify-between text-gray-500"><span>GST</span><span>₹{order.taxPrice}</span></div>
            <div className="flex justify-between font-bold text-gray-900 text-base pt-2 border-t border-gray-100">
              <span>Total</span><span>₹{order.totalPrice}</span>
            </div>
          </div>
        </div>

        {/* Shipping + Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-3">Delivery Address</h3>
            <p className="text-sm text-gray-600">{order.shippingAddress?.fullName}</p>
            <p className="text-sm text-gray-500">{order.shippingAddress?.street}</p>
            <p className="text-sm text-gray-500">{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}</p>
            <p className="text-sm text-gray-500 mt-1">📞 {order.shippingAddress?.phone}</p>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-800 mb-3">Payment</h3>
            <p className="text-sm text-gray-600 capitalize">Method: {order.paymentMethod}</p>
            <p className={`text-sm font-medium mt-1 ${order.isPaid ? 'text-green-600' : 'text-amber-600'}`}>
              {order.isPaid ? '✅ Paid' : '⏳ Payment Pending'}
            </p>
            {['pending', 'confirmed'].includes(order.status) && (
              <button onClick={handleCancel} className="mt-4 text-sm text-red-500 border border-red-200 rounded-full px-4 py-1.5 hover:bg-red-50 transition-colors">
                Cancel Order
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;
