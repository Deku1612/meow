import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUsers, FiPackage, FiShoppingBag, FiDollarSign, FiArrowUpRight, FiDownload } from 'react-icons/fi';
import toast from 'react-hot-toast';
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
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('30');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const [ordersFilter, setOrdersFilter] = useState('30');
  const [ordersCustomStart, setOrdersCustomStart] = useState('');
  const [ordersCustomEnd, setOrdersCustomEnd] = useState('');

  useEffect(() => {
    if (filter === 'custom' && (!customStart || !customEnd)) return;
    if (ordersFilter === 'custom' && (!ordersCustomStart || !ordersCustomEnd)) return;
    setLoading(true);
    adminAPI.getDashboard({ filter, customStart, customEnd, ordersFilter, ordersCustomStart, ordersCustomEnd })
      .then(res => setData(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [filter, customStart, customEnd, ordersFilter, ordersCustomStart, ordersCustomEnd]);

  const stats = data?.stats;
  const ordersByStatus = data?.ordersByStatus || [];
  const recentOrders = data?.recentOrders || [];
  const monthlySales = data?.monthlySales || [];

  const dateRange = data?.dateRange || {};
  let chartDays = [];

  if (dateRange.start && dateRange.end) {
    const start = new Date(dateRange.start);
    start.setHours(0, 0, 0, 0);
    const end = new Date(dateRange.end);
    end.setHours(23, 59, 59, 999);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    for (let i = 0; i < diffDays; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);

      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;

      const labelStr = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

      // Revenue Logic
      const existingRev = monthlySales.find(s => s._id === dateStr);
      chartDays.push({
        _id: dateStr,
        revenue: existingRev ? existingRev.revenue : 0,
        label: labelStr
      });
    }
  }

  const ordersDateRange = data?.ordersDateRange || {};
  let ordersChartDays = [];
  let validTotalOrders = data?.validTotalOrders || 0;

  if (ordersDateRange.start && ordersDateRange.end) {
    const start = new Date(ordersDateRange.start);
    start.setHours(0, 0, 0, 0);
    const end = new Date(ordersDateRange.end);
    end.setHours(23, 59, 59, 999);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    for (let i = 0; i < diffDays; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);

      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;

      const labelStr = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

      // Orders Logic
      const existingOrd = data?.monthlyOrdersGraph?.find(s => s._id === dateStr);
      ordersChartDays.push({
        _id: dateStr,
        count: existingOrd ? existingOrd.count : 0,
        label: labelStr
      });
    }
  }

  // Scale height against max revenue (min base scale of 100 to avoid flat max)
  const maxRevenue = Math.max(...chartDays.map(d => d.revenue), 100);
  const maxOrders = Math.max(...ordersChartDays.map(d => d.count), 5); // Ensure min scale of 5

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
            <StatCard index={0} title={`Total Revenue (${filter === 'custom' ? 'Custom' : filter + ' Days'})`} value={`₹${(stats?.totalRevenue || 0).toLocaleString('en-IN')}`} icon={FiDollarSign} color="#f43f5e" sub="Selected period" />
            <StatCard index={1} title={`Total Orders (${filter === 'custom' ? 'Custom' : filter + ' Days'})`} value={stats?.totalOrders || 0} icon={FiShoppingBag} color="#8b5cf6" sub="Selected period" />
            <StatCard index={2} title="Products" value={stats?.totalProducts || 0} icon={FiPackage} color="#0ea5e9" sub="In catalogue" />
            <StatCard index={3} title="Customers" value={stats?.totalUsers || 0} icon={FiUsers} color="#10b981" sub="Registered users" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2 flex flex-col gap-6">
              {/* Revenue Chart */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
                  <h3 className="font-display font-semibold text-gray-900 flex items-center gap-2">
                    Revenue
                    <span className="text-sm font-normal text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                      Total: ₹{(stats?.totalRevenue || 0).toLocaleString('en-IN')}
                    </span>
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <select value={filter} onChange={e => setFilter(e.target.value)} className="input-field text-sm py-1.5 min-w-[120px]">
                      <option value="7">Last 7 Days</option>
                      <option value="15">Last 15 Days</option>
                      <option value="30">Last 30 Days</option>
                      <option value="custom">Custom Range</option>
                    </select>
                    {filter === 'custom' && (
                      <div className="flex items-center gap-2">
                        <input type="date" value={customStart} onChange={e => setCustomStart(e.target.value)} className="input-field py-1.5 text-sm w-36" />
                        <span className="text-gray-400">-</span>
                        <input type="date" value={customEnd} onChange={e => setCustomEnd(e.target.value)} className="input-field py-1.5 text-sm w-36" />
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-end gap-[1px] h-63 flex-1 min-w-0">
                  {chartDays.map((d) => (
                    <div
                      key={d._id}
                      className="flex-1 h-full flex flex-col justify-end items-center gap-1 group relative cursor-pointer"
                      onClick={() => navigate(`/admin/orders?date=${d._id}`)}
                    >
                      <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[11px] px-2.5 py-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none shadow-lg text-center min-w-[70px]">
                        <div className="font-semibold text-rose-300 mb-0.5 whitespace-nowrap">{d.label}</div>
                        <div className="font-medium whitespace-nowrap">₹{d.revenue.toLocaleString('en-IN')}</div>
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-t-[4px] border-l-[4px] border-r-[4px] border-l-transparent border-r-transparent border-t-gray-900" />
                      </div>
                      <div
                        className={`w-full ${d.revenue > 0 ? 'bg-rose-200 group-hover:bg-rose-400' : 'bg-gray-50 group-hover:bg-gray-200'} rounded-t transition-colors`}
                        style={{ height: `${(d.revenue / maxRevenue) * 100}%`, minHeight: '4px' }}
                      />
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-3 text-[10px] text-gray-400 font-semibold px-0.5 uppercase tracking-wider">
                  <span>{chartDays.length > 0 ? chartDays[0].label : ''}</span>
                  <span>{chartDays.length > 0 ? chartDays[chartDays.length - 1].label : ''}</span>
                </div>
              </div>

              {/* Orders Chart */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
                  <h3 className="font-display font-semibold text-gray-900 flex items-center gap-2">
                    Orders
                    <span className="text-sm font-normal text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full" title="Excluding cancelled orders">
                      Valid Total: {validTotalOrders}
                    </span>
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <select value={ordersFilter} onChange={e => setOrdersFilter(e.target.value)} className="input-field text-sm py-1.5 min-w-[120px]">
                      <option value="7">Last 7 Days</option>
                      <option value="15">Last 15 Days</option>
                      <option value="30">Last 30 Days</option>
                      <option value="custom">Custom Range</option>
                    </select>
                    {ordersFilter === 'custom' && (
                      <div className="flex items-center gap-2">
                        <input type="date" value={ordersCustomStart} onChange={e => setOrdersCustomStart(e.target.value)} className="input-field py-1.5 text-sm w-36" />
                        <span className="text-gray-400">-</span>
                        <input type="date" value={ordersCustomEnd} onChange={e => setOrdersCustomEnd(e.target.value)} className="input-field py-1.5 text-sm w-36" />
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-end gap-[2px] h-36 flex-1 min-w-0">
                  {ordersChartDays.map((d) => (
                    <div
                      key={d._id}
                      className="flex-1 h-full flex flex-col justify-end items-center gap-1 group relative cursor-pointer"
                      onClick={() => navigate(`/admin/orders?date=${d._id}`)}
                    >
                      <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[11px] px-2.5 py-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none shadow-lg text-center min-w-[70px]">
                        <div className="font-semibold text-indigo-300 mb-0.5 whitespace-nowrap">{d.label}</div>
                        <div className="font-medium whitespace-nowrap">{d.count} Orders</div>
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-t-[4px] border-l-[4px] border-r-[4px] border-l-transparent border-r-transparent border-t-gray-900" />
                      </div>
                      <div
                        className={`w-full ${d.count > 0 ? 'bg-indigo-300 group-hover:bg-indigo-400' : 'bg-gray-50 group-hover:bg-gray-200'} rounded-t transition-colors`}
                        style={{ height: `${(d.count / maxOrders) * 100}%`, minHeight: '4px' }}
                      />
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-3 text-[10px] text-gray-400 font-semibold px-0.5 uppercase tracking-wider">
                  <span>{ordersChartDays.length > 0 ? ordersChartDays[0].label : ''}</span>
                  <span>{ordersChartDays.length > 0 ? ordersChartDays[ordersChartDays.length - 1].label : ''}</span>
                </div>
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
                    <div
                      key={status}
                      onClick={() => navigate(`/admin/orders?status=${status}`)}
                      className="flex items-center justify-between cursor-pointer hover:bg-gray-50 p-2 -mx-2 rounded-lg transition-colors"
                    >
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

          {/* Bottom Grid: Recent Orders & Inventory Alerts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

            {/* Recent Orders */}
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <h3 className="font-display font-semibold text-gray-900">Recent Orders</h3>
                <Link to="/admin/orders" className="text-sm text-rose-500 hover:underline">View All</Link>
              </div>
              <div className="overflow-x-auto flex-1">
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

            <div className="flex flex-col gap-6">
              {/* Inventory Alerts (Low Stock) */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-display font-semibold text-gray-900">Inventory Alerts</h3>
                  <Link to="/admin/products" className="text-sm text-rose-500 hover:underline">Manage</Link>
                </div>
                <div className="space-y-4 flex-1">
                  {(!data?.lowStockProducts || data.lowStockProducts.length === 0) ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center bg-gray-50 rounded-xl h-full border border-dashed border-gray-200">
                      <FiPackage className="text-gray-300 mb-2" size={24} />
                      <p className="text-gray-500 text-sm">All products are well stocked</p>
                    </div>
                  ) : (
                    data.lowStockProducts.map(product => (
                      <div key={product._id} className="flex items-center gap-3 p-3 rounded-xl bg-red-50/30 border border-red-100">
                        <div className="w-10 h-10 rounded-lg bg-white overflow-hidden shrink-0 border border-gray-100">
                          <img src={product.images?.[0]?.url || '/placeholder.jpg'} alt={product.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-gray-900 truncate">{product.name}</h4>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className={`w-2 h-2 rounded-full ${product.stock === 0 ? 'bg-red-500' : 'bg-orange-400'}`} />
                            <span className={`text-xs font-semibold ${product.stock === 0 ? 'text-red-600' : 'text-orange-600'}`}>
                              {product.stock === 0 ? 'Out of Stock' : `Only ${product.stock} left`}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Refund Alerts */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-display font-semibold text-gray-900">Refund Alerts</h3>
                  <Link to="/admin/orders?status=cancelled&isPaid=true" className="text-sm text-rose-500 hover:underline">Review All</Link>
                </div>
                <div className="space-y-4 flex-1">
                  {(!data?.pendingRefunds || data.pendingRefunds.length === 0) ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center bg-gray-50 rounded-xl h-full border border-dashed border-gray-200">
                      <span className="text-gray-300 mb-2 text-2xl">💸</span>
                      <p className="text-gray-500 text-sm">No pending refunds needed</p>
                    </div>
                  ) : (
                    data.pendingRefunds.map(refund => (
                      <div key={refund._id} className="flex items-center gap-3 p-3 rounded-xl bg-rose-50/50 border border-rose-100">
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-center mb-1">
                            <Link to={`/orders/${refund._id}`} className="text-sm font-bold text-gray-900 hover:text-rose-500 transition-colors">#{refund.orderNumber}</Link>
                            <span className="text-sm font-bold text-gray-900">₹{refund.totalPrice}</span>
                          </div>
                          <p className="text-xs text-gray-500 truncate">{refund.user?.name || 'Deleted User'} · Cancelled Order</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
};

export default AdminDashboard;
