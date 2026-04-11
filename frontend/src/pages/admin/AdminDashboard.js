import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUsers, FiPackage, FiShoppingBag, FiDollarSign, FiArrowUpRight, FiClock } from 'react-icons/fi';
import { adminAPI } from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';

const STATUS_COLORS = {
  pending: '#f59e0b',
  confirmed: '#3b82f6',
  processing: '#8b5cf6',
  shipped: '#6366f1',
  delivered: '#10b981',
  cancelled: '#ef4444',
};

const StatCard = ({ title, value, icon: Icon, color, sub, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.07 }}
    className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
  >
    <div className="flex items-center justify-between mb-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center`} style={{ background: `${color}18` }}>
        <Icon size={20} style={{ color }} />
      </div>
      <span className="text-xs text-green-500 font-medium flex items-center gap-1">
        <FiArrowUpRight size={12} /> Live
      </span>
    </div>
    <div className="font-display text-3xl font-bold text-gray-900 mb-1">{value}</div>
    <div className="text-sm text-gray-500">{title}</div>
    {sub && <div className="text-xs text-gray-400 mt-1">{sub}</div>}
  </motion.div>
);

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard()
      .then(res => setData(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats;
  const ordersByStatus = data?.ordersByStatus || [];
  const recentOrders = data?.recentOrders || [];
  const monthlySales = data?.monthlySales || [];

  // Generate continuous timeline to fill missing days with 0 revenue
  const last30Days = [...Array(30)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    const dateStr = d.toISOString().split('T')[0];
    const existing = monthlySales.find(s => s._id === dateStr);
    return {
      _id: dateStr,
      revenue: existing ? existing.revenue : 0,
      label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    };
  });

  // Scale height against max revenue (min base scale of 100 to avoid flat max)
  const maxRevenue = Math.max(...last30Days.map(d => d.revenue), 100);

  return (
    <AdminLayout title="Dashboard">
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-36 rounded-2xl" />)}
        </div>
      ) : (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard index={0} title="Total Revenue" value={`₹${(stats?.totalRevenue || 0).toLocaleString('en-IN')}`} icon={FiDollarSign} color="#f43f5e" sub="From paid orders" />
            <StatCard index={1} title="Total Orders" value={stats?.totalOrders || 0} icon={FiShoppingBag} color="#8b5cf6" sub="All time" />
            <StatCard index={2} title="Products" value={stats?.totalProducts || 0} icon={FiPackage} color="#0ea5e9" sub="In catalogue" />
            <StatCard index={3} title="Customers" value={stats?.totalUsers || 0} icon={FiUsers} color="#10b981" sub="Registered users" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Revenue Chart */}
            <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="font-display font-semibold text-gray-900 mb-6">Revenue (Last 30 Days)</h3>
              <div className="flex items-end gap-1 h-36">
                {last30Days.map((d) => (
                  <div key={d._id} className="flex-1 h-full flex flex-col justify-end items-center gap-1 group relative">
                    <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[11px] px-2.5 py-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none shadow-lg text-center min-w-[70px]">
                      <div className="font-semibold text-rose-300 mb-0.5 whitespace-nowrap">{d.label}</div>
                      <div className="font-medium whitespace-nowrap">₹{d.revenue.toLocaleString('en-IN')}</div>
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-t-[4px] border-l-[4px] border-r-[4px] border-l-transparent border-r-transparent border-t-gray-900" />
                    </div>
                    <div
                      className={`w-full ${d.revenue > 0 ? 'bg-rose-200 group-hover:bg-rose-400' : 'bg-gray-50 group-hover:bg-gray-200'} rounded-t transition-colors cursor-pointer`}
                      style={{ height: `${(d.revenue / maxRevenue) * 100}%`, minHeight: '4px' }}
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-3 text-[10px] text-gray-400 font-semibold px-0.5 uppercase tracking-wider">
                <span>{last30Days[0].label}</span>
                <span>{last30Days[29].label}</span>
              </div>
            </div>

            {/* Orders by Status */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="font-display font-semibold text-gray-900 mb-5">Orders by Status</h3>
              <div className="space-y-3">
                {ordersByStatus.length === 0 ? (
                  <p className="text-gray-300 text-sm text-center py-4">No orders yet</p>
                ) : (
                  ordersByStatus.map(({ _id: status, count }) => (
                    <div key={status} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: STATUS_COLORS[status] || '#6b7280' }} />
                        <span className="text-sm text-gray-600 capitalize">{status}</span>
                      </div>
                      <span className="text-sm font-semibold text-gray-900 bg-gray-100 px-2.5 py-0.5 rounded-full">{count}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="font-display font-semibold text-gray-900">Recent Orders</h3>
              <Link to="/admin/orders" className="text-sm text-rose-500 hover:underline">View All</Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    {['Order #', 'Customer', 'Items', 'Total', 'Status', 'Date'].map(h => (
                      <th key={h} className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentOrders.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-8 text-gray-400 text-sm">No orders yet</td></tr>
                  ) : (
                    recentOrders.map(order => (
                      <tr key={order._id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <Link to={`/orders/${order._id}`} className="text-sm font-medium text-rose-500 hover:underline">
                            #{order.orderNumber}
                          </Link>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700">{order.user?.name || 'N/A'}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">{order.items?.length}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">₹{order.totalPrice}</td>
                        <td className="px-6 py-4">
                          <span className="badge text-xs capitalize" style={{
                            background: `${STATUS_COLORS[order.status]}18`,
                            color: STATUS_COLORS[order.status]
                          }}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-gray-400">
                          {new Date(order.createdAt).toLocaleDateString('en-IN')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
};

export default AdminDashboard;
