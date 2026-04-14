import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiTrash2, FiUser, FiMail, FiPhone, FiPackage, FiDownload, FiSend, FiX } from 'react-icons/fi';
import { adminAPI, orderAPI } from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';
import toast from 'react-hot-toast';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [expandedUser, setExpandedUser] = useState(null);
  const [userOrders, setUserOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getUsers({ search, page });
      setUsers(res.data.users);
      setPagination(res.data.pagination);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [page, search]);// eslint-disable-line

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"?`)) return;
    try {
      await adminAPI.deleteUser(id);
      setUsers(prev => prev.filter(u => u._id !== id));
      toast.success('User deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleExport = async () => {
    try {
      const toastId = toast.loading('Generating Customers report...');
      const res = await adminAPI.getUsersReport();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `customers_report_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report downloaded successfully!', { id: toastId });
    } catch (err) {
      toast.error('Failed to download report');
    }
  };

  const handleViewOrders = async (user) => {
    if (expandedUser === user._id) {
      setExpandedUser(null);
      return;
    }
    setExpandedUser(user._id);
    setLoadingOrders(true);
    try {
      const res = await orderAPI.getAll({ user: user._id, limit: 10 });
      setUserOrders(res.data.orders);
    } catch (err) {
      toast.error('Failed to fetch orders');
    } finally {
      setLoadingOrders(false);
    }
  };
  return (
    <AdminLayout title="Users">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name or email..." className="input-field pl-10 py-2.5 text-sm" />
        </div>
        <div className="flex items-center gap-4">
          <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 shadow-sm rounded-xl text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors whitespace-nowrap">
            <FiDownload size={14} className="text-gray-500" /> Export CSV
          </button>
          <span className="text-sm text-gray-400">{pagination.total || 0} users</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['User', 'Email', 'Phone', 'Role', 'Verified', 'Joined', 'Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(6)].map((_, i) => <tr key={i}>{[...Array(7)].map((__, j) => <td key={j} className="px-5 py-4"><div className="skeleton h-4 rounded w-24" /></td>)}</tr>)
              ) : users.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-gray-400">No users found</td></tr>
              ) : (
                users.map((user, i) => (
                  <React.Fragment key={user._id}>
                  <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className={`hover:bg-gray-50/50 transition-colors ${expandedUser === user._id ? 'bg-rose-50/30' : ''}`}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-rose-100 rounded-full flex items-center justify-center text-sm font-bold text-rose-600">
                          {user.name?.[0]?.toUpperCase()}
                        </div>
                        <span className="font-medium text-gray-900 text-sm">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600">{user.email}</td>
                    <td className="px-5 py-4 text-sm text-gray-500">{user.phone || '—'}</td>
                    <td className="px-5 py-4">
                      <span className={`badge text-xs capitalize ${user.role === 'admin' ? 'bg-purple-50 text-purple-600' : 'bg-gray-100 text-gray-600'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-sm ${user.isVerified ? 'text-green-500' : 'text-amber-500'}`}>
                        {user.isVerified ? '✅' : '⏳'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-400">
                      {new Date(user.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleViewOrders(user)}
                          title="View Orders"
                          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${expandedUser === user._id ? 'bg-rose-500 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                          <FiPackage size={14} />
                        </button>
                        {user.role !== 'admin' && (
                          <button onClick={() => handleDelete(user._id, user.name)}
                            title="Delete User"
                            className="w-8 h-8 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 flex items-center justify-center transition-colors">
                            <FiTrash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                  {/* Expanded row */}
                  <AnimatePresence>
                    {expandedUser === user._id && (
                      <tr>
                        <td colSpan={7} className="px-0 py-0">
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden bg-rose-50/20"
                          >
                            <div className="p-6 border-t border-rose-100">
                              <h4 className="text-sm font-semibold text-gray-800 mb-4">{user.name}'s Last 10 Orders</h4>
                              {loadingOrders ? (
                                 <div className="flex justify-center p-4"><div className="w-5 h-5 border-2 border-rose-500 border-t-transparent rounded-full animate-spin"></div></div>
                              ) : userOrders.length === 0 ? (
                                 <div className="text-sm text-gray-500 text-center p-4 bg-white rounded-lg border border-gray-100 shadow-sm">No orders found for this user.</div>
                              ) : (
                                 <div className="space-y-3">
                                   {userOrders.map(order => (
                                      <div key={order._id} className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                                        <div>
                                          <div className="text-sm font-bold text-rose-500">#{order.orderNumber}</div>
                                          <div className="text-xs text-gray-400 mt-0.5">{new Date(order.createdAt).toLocaleDateString('en-IN')}</div>
                                        </div>
                                        <div className="text-sm">
                                          <span className="text-gray-500">{order.items?.length} items</span>
                                          <span className="mx-2 text-gray-300">|</span>
                                          <span className="font-bold text-gray-900">₹{order.totalPrice}</span>
                                        </div>
                                        <div>
                                          <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${
                                            order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                                            order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                            'bg-amber-100 text-amber-700'
                                          }`}>{order.status}</span>
                                        </div>
                                      </div>
                                   ))}
                                 </div>
                              )}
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
      </div>
    </AdminLayout>
  );
};

export default AdminUsers;
