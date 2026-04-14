import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronDown, FiChevronUp, FiFilter, FiSearch, FiX, FiTrash2, FiDownload, FiAlertCircle } from 'react-icons/fi';
import { orderAPI, adminAPI } from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';

const STATUS_OPTIONS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];
const STATUS_COLORS = {
  pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  processing: 'bg-purple-50 text-purple-700 border-purple-200',
  shipped: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  delivered: 'bg-green-50 text-green-700 border-green-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
  refunded: 'bg-gray-50 text-gray-700 border-gray-200',
};

const AdminOrders = () => {
  const [searchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState(searchParams.get('status') || '');
  const [filterIsPaid, setFilterIsPaid] = useState(searchParams.get('isPaid') || '');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState(searchParams.get('date') || '');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [tempStatus, setTempStatus] = useState('');
  const [tempDate, setTempDate] = useState('');
  const [tempIsPaid, setTempIsPaid] = useState('');

  useEffect(() => {
    if (filtersOpen) {
      setTempStatus(filterStatus);
      setTempDate(dateFilter);
      setTempIsPaid(filterIsPaid);
    }
  }, [filtersOpen, filterStatus, dateFilter, filterIsPaid]); // run when opening

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await orderAPI.getAll({ page, limit: 20, status: filterStatus || undefined, search: searchQuery || undefined, date: dateFilter || undefined, isPaid: filterIsPaid || undefined });
      setOrders(res.data.orders);
      setPagination(res.data.pagination);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [page, filterStatus, searchQuery, dateFilter]);// eslint-disable-line

  const handleStatusUpdate = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      await orderAPI.updateStatus(orderId, { status: newStatus, note: `Status changed to ${newStatus} by admin` });
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: newStatus } : o));
      toast.success(`Order status updated to ${newStatus}`);
    } catch (err) {
      toast.error('Update failed');
    } finally {
      setUpdatingId(null);
    }
  };

  const handlePaymentToggle = async (order) => {
    if(!window.confirm(`Mark order #${order.orderNumber} as ${order.isPaid ? 'Unpaid' : 'Paid'}?`)) return;
    setUpdatingId(order._id);
    try {
      await orderAPI.updatePaymentStatus(order._id, { isPaid: !order.isPaid });
      setOrders(prev => prev.map(o => o._id === order._id ? { ...o, isPaid: !o.isPaid } : o));
      toast.success('Payment status updated');
    } catch (err) {
      toast.error('Failed to update payment');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteOrder = async (orderId, orderNumber) => {
    if (!window.confirm(`Are you sure you want to delete order #${orderNumber}? This action cannot be undone.`)) return;
    try {
      await orderAPI.delete(orderId);
      setOrders(orders.filter(o => o._id !== orderId));
      toast.success(`Order #${orderNumber} deleted successfully`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete order');
    }
  };

  const handleExport = async () => {
    try {
      const toastId = toast.loading('Generating Orders report...');
      const res = await adminAPI.getOrdersReport();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `orders_report_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report downloaded successfully!', { id: toastId });
    } catch (err) {
      toast.error('Failed to download report');
    }
  };

  return (
    <AdminLayout title="Orders">

      {/* Filtering Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3 flex-wrap w-full sm:w-auto">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[200px] sm:w-64">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
            <input
              type="text"
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="Search orders..."
              className="w-full pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-rose-100 transition-all"
            />
            {searchInput && (
              <button onClick={() => setSearchInput('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                <FiX size={14} />
              </button>
            )}
          </div>

          {/* Filters Dropdown */}
          <div className="relative">
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className={`flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium transition-colors ${(filterStatus || dateFilter) ? 'text-rose-600 border-rose-200 bg-rose-50 z-20 relative' : 'text-gray-700 hover:bg-gray-50 z-20 relative'
                }`}
            >
              <FiFilter size={15} /> Filters
              {(filterStatus || dateFilter) && (
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 absolute top-2 right-2 flex relative right-0 top-0 ml-1"></span>
              )}
            </button>

            {filtersOpen && (
              <div
                className="fixed inset-0 z-10"
                onClick={() => setFiltersOpen(false)}
              />
            )}

            <AnimatePresence>
              {filtersOpen && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="absolute left-0 sm:left-full top-full mt-2 lg:top-0 lg:mt-0 sm:ml-3 w-64 bg-white border border-gray-100 shadow-xl rounded-xl p-5 z-20"
                >
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Status</label>
                      <select
                        value={tempStatus}
                        onChange={(e) => setTempStatus(e.target.value)}
                        className="w-full input-field py-2 text-sm border border-gray-200 rounded-lg px-3 focus:outline-none focus:border-rose-300 focus:ring-1 focus:ring-rose-300 capitalize bg-white"
                      >
                        <option value="">All Statuses</option>
                        {STATUS_OPTIONS.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Payment</label>
                      <select
                        value={tempIsPaid}
                        onChange={(e) => setTempIsPaid(e.target.value)}
                        className="w-full input-field py-2 text-sm border border-gray-200 rounded-lg px-3 focus:outline-none focus:border-rose-300 focus:ring-1 focus:ring-rose-300 bg-white"
                      >
                        <option value="">All Payments</option>
                        <option value="true">Paid</option>
                        <option value="false">Pending</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Date</label>
                      <input
                        type="date"
                        value={tempDate}
                        onChange={(e) => setTempDate(e.target.value)}
                        className="w-full input-field py-2 text-sm border border-gray-200 rounded-lg px-3 focus:outline-none focus:border-rose-300 focus:ring-1 focus:ring-rose-300 bg-white"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-6">
                    <button
                      onClick={() => {
                        setFilterStatus(tempStatus);
                        setDateFilter(tempDate);
                        setFilterIsPaid(tempIsPaid);
                        setPage(1);
                        setFiltersOpen(false);
                      }}
                      className="flex-1 bg-rose-500 text-white rounded-lg text-xs py-2 font-semibold hover:bg-rose-600 transition-colors"
                    >
                      Apply
                    </button>

                    <button
                      onClick={() => {
                        setTempStatus(''); setTempDate(''); setTempIsPaid('');
                        setFilterStatus(''); setDateFilter(''); setFilterIsPaid('');
                        setPage(1);
                        setFiltersOpen(false);
                      }}
                      className="flex-1 bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs py-2 font-semibold hover:bg-red-100 transition-colors flex items-center justify-center gap-1"
                    >
                      <FiX size={12} /> Clear All
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex items-center gap-4 sm:ml-auto w-full sm:w-auto justify-between sm:justify-end">
          <div className="text-sm text-gray-500 min-w-[120px] sm:text-right">
            Showing {pagination.total || 0} orders
          </div>
          {/* Export Button */}
          <button onClick={handleExport} className="flex items-center gap-2 px-3 py-2 border border-gray-200 shadow-sm rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors whitespace-nowrap">
            <FiDownload size={14} className="text-gray-500" /> Export CSV
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['', 'Order #', 'Customer', 'Items', 'Total', 'Payment', 'Status', 'Date', ''].map((h, index) => (
                  <th key={index} className="text-left px-4 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}>{[...Array(9)].map((__, j) => <td key={j} className="px-4 py-4"><div className="skeleton h-4 rounded w-20" /></td>)}</tr>
                ))
              ) : orders.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-12 text-gray-400">No orders found</td></tr>
              ) : (
                orders.map((order, i) => (
                  <React.Fragment key={order._id}>
                    <motion.tr
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                      className={`hover:bg-gray-50/50 transition-colors ${expandedOrder === order._id ? 'bg-rose-50/30' : ''}`}
                    >
                      <td className="px-4 py-4">
                        <button onClick={() => setExpandedOrder(expandedOrder === order._id ? null : order._id)}
                          className="text-gray-400 hover:text-rose-500 transition-colors">
                          {expandedOrder === order._id ? <FiChevronUp size={15} /> : <FiChevronDown size={15} />}
                        </button>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-sm font-semibold text-rose-500">#{order.orderNumber}</span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-sm font-medium text-gray-900">{order.user?.name || order.shippingAddress?.fullName || 'N/A'}</div>
                        <div className="text-xs text-gray-400">{order.user?.email || 'Deleted User'}</div>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500">{order.items?.length}</td>
                      <td className="px-4 py-4 text-sm font-bold text-gray-900">₹{order.totalPrice}</td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            disabled={updatingId === order._id}
                            onClick={() => handlePaymentToggle(order)}
                            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${
                              order.isPaid ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-300 hover:bg-gray-400'
                            } ${updatingId === order._id ? 'opacity-50 cursor-not-allowed' : ''}`}
                            title={`Click to mark as ${order.isPaid ? 'Pending' : 'Paid'}`}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                                order.isPaid ? 'translate-x-[18px]' : 'translate-x-1'
                              }`}
                            />
                          </button>
                          <span className={`text-[11px] font-bold uppercase tracking-wider ${order.isPaid ? 'text-green-600' : 'text-gray-400'}`}>
                            {order.isPaid ? 'Paid' : 'Pending'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        {updatingId === order._id ? (
                          <div className="w-4 h-4 border-2 border-rose-300 border-t-rose-500 rounded-full animate-spin" />
                        ) : (
                          <select
                            value={order.status}
                            onChange={e => handleStatusUpdate(order._id, e.target.value)}
                            className={`text-xs font-medium px-2 py-1.5 rounded-lg border capitalize cursor-pointer focus:outline-none focus:ring-1 focus:ring-rose-300 ${STATUS_COLORS[order.status]}`}
                          >
                            {STATUS_OPTIONS.map(s => <option key={s} value={s} className="capitalize bg-white text-gray-700">{s}</option>)}
                          </select>
                        )}
                      </td>
                      <td className="px-4 py-4 text-xs text-gray-400 whitespace-nowrap">
                        {new Date(order.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap text-right">
                        <button onClick={(e) => { e.stopPropagation(); handleDeleteOrder(order._id, order.orderNumber); }}
                          title="Delete Order"
                          className="w-8 h-8 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 flex items-center justify-center transition-colors ml-auto">
                          <FiTrash2 size={14} />
                        </button>
                      </td>
                    </motion.tr>

                    {/* Expanded row */}
                    <AnimatePresence>
                      {expandedOrder === order._id && (
                        <tr>
                          <td colSpan={9} className="px-0 py-0">
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="px-6 py-5 bg-rose-50/30 border-t border-rose-100">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                  {/* Items */}
                                  <div className="md:col-span-2">
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">Order Items</h4>
                                    <div className="space-y-2">
                                      {order.items?.map((item, j) => (
                                        <div key={j} className="flex items-center gap-3 bg-white rounded-xl p-3 border border-gray-100">
                                          <div className="w-9 h-9 rounded-lg bg-rose-50 flex items-center justify-center text-base shrink-0">
                                            {item.isCustom ? '🧼' : <img src={item.image} alt="" className="w-full h-full object-cover rounded-lg" />}
                                          </div>
                                          <div className="flex-1 min-w-0">
                                            <div className="text-sm font-medium text-gray-800 truncate">{item.name}</div>
                                            <div className="text-xs text-gray-400">Qty: {item.quantity} × ₹{item.price}</div>
                                          </div>
                                          <span className="text-sm font-semibold text-gray-900">₹{item.price * item.quantity}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Shipping */}
                                  <div>
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">Shipping Address</h4>
                                    <div className="bg-white rounded-xl p-4 border border-gray-100 text-sm">
                                      <p className="font-medium text-gray-800">{order.shippingAddress?.fullName}</p>
                                      <p className="text-gray-500 mt-1">{order.shippingAddress?.street}</p>
                                      <p className="text-gray-500">{order.shippingAddress?.city}, {order.shippingAddress?.state}</p>
                                      <p className="text-gray-500">{order.shippingAddress?.pincode}</p>
                                      <p className="text-gray-500 mt-1">📞 {order.shippingAddress?.phone}</p>
                                    </div>
                                    <div className="mt-3 bg-white rounded-xl p-4 border border-gray-100 text-sm">
                                      <div className="flex justify-between text-gray-500 mb-1"><span>Items</span><span>₹{order.itemsPrice}</span></div>
                                      <div className="flex justify-between text-gray-500 mb-1"><span>Shipping</span><span>{order.shippingPrice === 0 ? 'FREE' : `₹${order.shippingPrice}`}</span></div>
                                      <div className="flex justify-between font-bold text-gray-900 border-t pt-2 mt-2"><span>Total</span><span>₹{order.totalPrice}</span></div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          </td>
                        </tr>
                      )}
                    </AnimatePresence>
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
            <span className="text-sm text-gray-400">Page {page} of {pagination.pages} · {pagination.total} orders</span>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-40 hover:border-rose-300 transition-colors">Prev</button>
              <button disabled={page === pagination.pages} onClick={() => setPage(p => p + 1)} className="px-3 py-1.5 text-sm border rounded-lg disabled:opacity-40 hover:border-rose-300 transition-colors">Next</button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminOrders;
