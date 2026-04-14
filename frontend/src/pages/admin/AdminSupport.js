import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiTrash2, FiMessageSquare, FiChevronDown, FiChevronUp, FiCheckCircle, FiClock, FiFilter, FiX } from 'react-icons/fi';
import { supportAPI } from '../../services/api';
import AdminLayout from '../../components/admin/AdminLayout';
import toast from 'react-hot-toast';

const STATUS_COLORS = {
  open: 'bg-red-50 text-red-500 border-red-200',
  in_progress: 'bg-yellow-50 text-yellow-600 border-yellow-200',
  resolved: 'bg-green-50 text-green-600 border-green-200',
};

const AdminSupport = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [expandedId, setExpandedId] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  // Local state for filter popup so it only applies when "Apply" is clicked
  const [tempType, setTempType] = useState('');
  const [tempStatus, setTempStatus] = useState('');
  const [tempDate, setTempDate] = useState('');

  useEffect(() => {
    if (filtersOpen) {
      setTempType(filterType);
      setTempStatus(filterStatus);
      setTempDate(dateFilter);
    }
  }, [filtersOpen]); // only run when opening

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await supportAPI.getAll({
        page, limit: 15,
        status: filterStatus || undefined,
        type: filterType || undefined,
        search: search || undefined,
        date: dateFilter || undefined
      });
      setTickets(res.data.tickets);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [page, filterStatus, filterType, search, dateFilter]); // eslint-disable-line

  const handleStatusChange = async (id, newStatus) => {
    try {
      await supportAPI.updateStatus(id, { status: newStatus });
      setTickets(tickets.map(t => t._id === id ? { ...t, status: newStatus } : t));
      toast.success(`Ticket marked as ${newStatus}`);
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleSaveMemo = async (id, memo) => {
    try {
      await supportAPI.updateStatus(id, { adminMemo: memo });
      setTickets(tickets.map(t => t._id === id ? { ...t, adminMemo: memo } : t));
      toast.success('Admin notes saved');
    } catch (err) {
      toast.error('Failed to save notes');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this ticket?")) return;
    try {
      await supportAPI.delete(id);
      setTickets(tickets.filter(t => t._id !== id));
      toast.success('Ticket deleted');
    } catch (err) {
      toast.error('Failed to delete ticket');
    }
  };

  return (
    <AdminLayout title="Inbox & Feedback">

      {/* Filtering Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3 flex-wrap">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[200px]">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
            <input
              type="text"
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="Search subject or name..."
              className="w-full pl-9 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-rose-100 transition-all"
            />
          </div>

          {/* Filters Dropdown */}
          <div className="relative">
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className={`flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium transition-colors ${(filterStatus || filterType || dateFilter) ? 'text-rose-600 border-rose-200 bg-rose-50 z-20 relative' : 'text-gray-700 hover:bg-gray-50 z-20 relative'
                }`}
            >
              <FiFilter size={15} /> Filters
              {(filterStatus || filterType || dateFilter) && (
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
                  className="absolute left-full top-0 ml-3 w-64 bg-white border border-gray-100 shadow-xl rounded-xl p-5 z-20"
                >
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Status</label>
                      <select
                        value={tempStatus}
                        onChange={(e) => setTempStatus(e.target.value)}
                        className="w-full input-field py-2 text-sm"
                      >
                        <option value="">All Statuses</option>
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Type</label>
                      <select
                        value={tempType}
                        onChange={(e) => setTempType(e.target.value)}
                        className="w-full input-field py-2 text-sm"
                      >
                        <option value="">All Types</option>
                        <option value="support">Support</option>
                        <option value="feedback">Feedback</option>
                        <option value="inquiry">Inquiry</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Date</label>
                      <input
                        type="date"
                        value={tempDate}
                        onChange={(e) => setTempDate(e.target.value)}
                        className="w-full input-field py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-6">
                    <button
                      onClick={() => {
                        setFilterStatus(tempStatus);
                        setFilterType(tempType);
                        setDateFilter(tempDate);
                        setPage(1);
                        setFiltersOpen(false);
                      }}
                      className="flex-1 btn-primary text-xs py-2"
                    >
                      Apply
                    </button>

                    <button
                      onClick={() => {
                        setTempStatus(''); setTempType(''); setTempDate('');
                        setFilterStatus(''); setFilterType(''); setDateFilter('');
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

        <div className="text-sm text-gray-500 text-right min-w-[120px]">
          Showing {pagination.total || 0} tickets
        </div>
      </div>

      {/* Ticket List */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="w-12 px-4 py-3.5"></th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Subject & Type</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="w-12 px-4 py-3.5 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>{[...Array(6)].map((__, j) => <td key={j} className="px-4 py-4"><div className="skeleton h-4 rounded w-24" /></td>)}</tr>
                ))
              ) : tickets.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400">No tickets found</td></tr>
              ) : (
                tickets.map((ticket, i) => (
                  <React.Fragment key={ticket._id}>
                    <motion.tr
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                      className={`hover:bg-gray-50/50 transition-colors ${expandedId === ticket._id ? 'bg-rose-50/20' : ''}`}
                    >
                      <td className="px-4 py-4 text-center">
                        <button onClick={() => setExpandedId(expandedId === ticket._id ? null : ticket._id)} className="text-gray-400 hover:text-rose-500 transition-colors bg-white border border-gray-200 rounded-lg p-1.5 shadow-sm">
                          {expandedId === ticket._id ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
                        </button>
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-medium text-gray-900 text-sm">{ticket.name}</div>
                        <div className="text-xs text-gray-500">{ticket.email}</div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-medium text-gray-900 text-sm">{ticket.subject}</div>
                        <div className="text-xs uppercase tracking-wider mt-0.5 font-semibold text-gray-400">{ticket.type}</div>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500 whitespace-nowrap">
                        {new Date(ticket.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-4">
                        <select
                          value={ticket.status}
                          onChange={(e) => handleStatusChange(ticket._id, e.target.value)}
                          className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border capitalize cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-rose-200 transition-colors ${STATUS_COLORS[ticket.status]}`}
                        >
                          <option value="open">Open</option>
                          <option value="in_progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <button onClick={() => handleDelete(ticket._id)} className="text-gray-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-lg">
                          <FiTrash2 size={16} />
                        </button>
                      </td>
                    </motion.tr>

                    {/* Expandable Content Area */}
                    <AnimatePresence>
                      {expandedId === ticket._id && (
                        <tr>
                          <td colSpan={6} className="p-0">
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                              <div className="px-6 py-6 bg-rose-50/20 border-t border-rose-100 flex gap-8 flex-col lg:flex-row">

                                {/* Message Body */}
                                <div className="flex-1">
                                  <h4 className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                                    <FiMessageSquare /> Customer Message
                                  </h4>
                                  <div className="bg-white p-5 rounded-2xl border border-gray-100 text-sm text-gray-700 whitespace-pre-wrap shadow-sm">
                                    {ticket.message}
                                  </div>
                                </div>

                                {/* Admin Notes */}
                                <div className="flex-1 lg:max-w-md">
                                  <h4 className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                                    <FiClock /> Internal Admin Notes
                                  </h4>
                                  <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm relative">
                                    <textarea
                                      defaultValue={ticket.adminMemo}
                                      onBlur={(e) => {
                                        if (e.target.value !== ticket.adminMemo) {
                                          handleSaveMemo(ticket._id, e.target.value);
                                        }
                                      }}
                                      placeholder="Add internal notes about resolving this ticket..."
                                      className="w-full text-sm text-gray-700 resize-none focus:outline-none placeholder:text-gray-300"
                                      rows="4"
                                    />
                                    <div className="absolute right-3 bottom-3 flex gap-2">
                                      {ticket.status !== 'resolved' && (
                                        <button
                                          onClick={() => handleStatusChange(ticket._id, 'resolved')}
                                          className="text-xs bg-green-50 text-green-600 hover:bg-green-100 px-3 py-1.5 rounded-lg font-medium transition-colors border border-green-200 flex items-center gap-1"
                                        >
                                          <FiCheckCircle size={12} /> Mark Resolved
                                        </button>
                                      )}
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

        {/* Pagination Controls */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
            <span className="text-sm text-gray-500">
              Page {pagination.page} of {pagination.pages}
            </span>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                className="px-3 py-1.5 text-sm border border-gray-200 bg-white rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors">
                Prev
              </button>
              <button disabled={page === pagination.pages} onClick={() => setPage(p => p + 1)}
                className="px-3 py-1.5 text-sm border border-gray-200 bg-white rounded-lg disabled:opacity-40 hover:bg-gray-50 transition-colors">
                Next
              </button>
            </div>
          </div>
        )}
      </div>

    </AdminLayout>
  );
};

export default AdminSupport;
