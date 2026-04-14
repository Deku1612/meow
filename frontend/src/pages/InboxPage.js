import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiPackage, FiMessageSquare, FiBell, FiTrash2 } from 'react-icons/fi';
import { messageAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function InboxPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const res = await messageAPI.getMy();
      setMessages(res.data.messages || []);
      
      // Mark all unread as read when opening Inbox
      const unreads = res.data.messages.filter(m => !m.isRead);
      for (const m of unreads) {
        await messageAPI.markAsRead(m._id).catch(() => {});
      }
    } catch (e) {
      toast.error('Failed to load inbox');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await messageAPI.delete(id);
      setMessages(messages.filter(m => m._id !== id));
      toast.success('Notification deleted');
    } catch (e) {
      toast.error('Failed to delete notification');
    }
  };

  return (
    <div className="py-12 bg-gray-50 min-h-screen pt-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-rose-100 rounded-2xl flex items-center justify-center text-rose-500">
            <FiBell size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold text-gray-900">Your Inbox</h1>
            <p className="text-gray-500 mt-1">View your notifications and order updates</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden min-h-[400px]">
          {loading ? (
            <div className="flex justify-center p-12">
              <div className="w-8 h-8 rounded-full border-4 border-rose-500 border-t-transparent animate-spin" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-20 text-gray-400">
              <FiBell size={48} className="mb-4 opacity-20" />
              <p>Your inbox is empty</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {messages.map((msg, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  key={msg._id}
                  className="p-6 flex items-start gap-4 hover:bg-gray-50 transition-colors group"
                >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${msg.type === 'admin_direct' || msg.type === 'support' ? 'bg-indigo-100 text-indigo-500' : 'bg-rose-100 text-rose-500'}`}>
                    {msg.type === 'admin_direct' || msg.type === 'support' ? <FiMessageSquare size={20} /> : <FiPackage size={20} />}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-4 mb-2">
                      <h3 className="text-lg font-bold text-gray-900 truncate">
                        {msg.subject}
                      </h3>
                      <span className="text-sm text-gray-400 shrink-0">
                        {new Date(msg.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{msg.body}</p>
                  </div>

                  <button 
                    onClick={() => handleDelete(msg._id)}
                    className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100 shrink-0"
                    title="Delete notification"
                  >
                    <FiTrash2 size={18} />
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
