// OrderSuccessPage.js
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { orderAPI } from '../../services/api';

const OrderSuccessPage = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    orderAPI.getOne(orderId).then(res => setOrder(res.data.order)).catch(() => {});
  }, [orderId]);

  return (
    <div className="pt-24 pb-20 min-h-screen flex items-center justify-center">
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="text-center max-w-md mx-auto p-8">
        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: 2, duration: 0.4 }}
          className="text-7xl mb-5">🎉</motion.div>
        <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">Order Placed!</h1>
        {order && (
          <p className="text-gray-500 mb-2">Order #{order.orderNumber}</p>
        )}
        <p className="text-gray-400 mb-8">Thank you for shopping with Khushi Enterprise. Your handcrafted soaps are being prepared with love! 🧼</p>
        <div className="flex gap-3 justify-center">
          <Link to="/orders" className="btn-primary">View Orders</Link>
          <Link to="/shop" className="btn-outline">Continue Shopping</Link>
        </div>
      </motion.div>
    </div>
  );
};

export default OrderSuccessPage;
