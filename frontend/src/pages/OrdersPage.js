// OrdersPage.js
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPackage, FiChevronRight } from 'react-icons/fi';
import { orderAPI } from '../services/api';

const STATUS_COLORS = {
  pending: 'bg-yellow-50 text-yellow-700',
  confirmed: 'bg-blue-50 text-blue-700',
  processing: 'bg-purple-50 text-purple-700',
  shipped: 'bg-indigo-50 text-indigo-700',
  delivered: 'bg-green-50 text-green-700',
  cancelled: 'bg-red-50 text-red-700',
};

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getMy().then(res => setOrders(res.data.orders)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="pt-24 pb-20 min-h-screen bg-gray-50">
      <div className="page-container max-w-3xl">
        <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">My Orders</h1>

        {loading ? (
          <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20">
            <FiPackage size={48} className="text-gray-200 mx-auto mb-4" />
            <h3 className="font-display text-xl font-bold text-gray-600 mb-2">No orders yet</h3>
            <Link to="/shop" className="btn-primary inline-block mt-4">Start Shopping</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order, i) => (
              <motion.div key={order._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link to={`/orders/${order._id}`} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center">
                    <FiPackage size={20} className="text-rose-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-gray-900 text-sm">#{order.orderNumber}</span>
                      <span className={`badge text-xs capitalize ${STATUS_COLORS[order.status] || 'bg-gray-50 text-gray-600'}`}>{order.status}</span>
                    </div>
                    <p className="text-xs text-gray-400">{order.items?.length} item(s) · ₹{order.totalPrice} · {new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                  </div>
                  <FiChevronRight size={16} className="text-gray-300" />
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
