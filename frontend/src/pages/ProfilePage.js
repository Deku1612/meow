// ProfilePage.js
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiPhone, FiSave, FiStar, FiEdit2, FiTrash2, FiDroplet, FiFeather, FiBox, FiCheck, FiInbox } from 'react-icons/fi';
import { authAPI, productAPI, orderAPI, messageAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import StarRating from '../components/common/StarRating';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { user, updateUser, unreadMessages, updateUnreadMessages } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [customSoaps, setCustomSoaps] = useState([]);
  const [loadingCustomSoaps, setLoadingCustomSoaps] = useState(false);
  const [editingNameId, setEditingNameId] = useState(null);
  const [tempName, setTempName] = useState('');
  const [messages, setMessages] = useState([]);
  const navigate = useNavigate();

  React.useEffect(() => {
    fetchMessages();
  }, []);

  React.useEffect(() => {
    if (activeTab === 'reviews') {
      fetchReviews();
    } else if (activeTab === 'custom-soaps') {
      fetchCustomSoaps();
    }
  }, [activeTab]);

  const fetchMessages = async () => {
    try {
      const res = await messageAPI.getMy();
      setMessages(res.data.messages || []);
      updateUnreadMessages(res.data.unreadCount || 0);
    } catch (err) {}
  };

  const fetchReviews = async () => {
    setLoadingReviews(true);
    try {
      const res = await productAPI.getMyReviews();
      setReviews(res.data.reviews || []);
    } catch (err) {
      toast.error('Failed to load your reviews');
    } finally {
      setLoadingReviews(false);
    }
  };

  const fetchCustomSoaps = async () => {
    setLoadingCustomSoaps(true);
    try {
      const res = await orderAPI.getMyCustomSoaps();
      setCustomSoaps(res.data.customSoaps || []);
    } catch (err) {
      toast.error('Failed to load custom soaps');
    } finally {
      setLoadingCustomSoaps(false);
    }
  };

  const handleDeleteReview = async (productId, reviewId) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await productAPI.deleteReview(productId, reviewId);
      setReviews(prev => prev.filter(r => r.reviewId !== reviewId));
      toast.success('Review deleted');
    } catch (err) {
      toast.error('Failed to delete review');
    }
  };

  const handleRenameSoap = async (soap) => {
    try {
      if (tempName.trim() === '') return setEditingNameId(null);
      await orderAPI.updateCustomSoapName(soap.orderId, soap._id, { recipeName: tempName });
      setCustomSoaps(prev => prev.map(s => s._id === soap._id ? { ...s, recipeName: tempName } : s));
      toast.success('Name updated!');
    } catch (err) {
      toast.error('Failed to update name');
    }
    setEditingNameId(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.updateProfile(form);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error('Update failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="pt-24 pb-20 min-h-screen bg-gray-50">
      <div className="page-container max-w-3xl">
        <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">My Account</h1>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
          <button onClick={() => setActiveTab('profile')} className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'profile' ? 'bg-rose-500 text-white' : 'bg-white text-gray-600 hover:bg-rose-50'} shadow-sm`}>
            Profile Details
          </button>
          <button onClick={() => setActiveTab('reviews')} className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-colors ${activeTab === 'reviews' ? 'bg-rose-500 text-white' : 'bg-white text-gray-600 hover:bg-rose-50'} shadow-sm`}>
            My Reviews
          </button>
          <button onClick={() => setActiveTab('custom-soaps')} className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${activeTab === 'custom-soaps' ? 'bg-rose-500 text-white' : 'bg-white text-gray-600 hover:bg-rose-50'} shadow-sm`}>
            My Soaps
          </button>
          <button onClick={() => setActiveTab('inbox')} className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${activeTab === 'inbox' ? 'bg-rose-500 text-white' : 'bg-white text-gray-600 hover:bg-rose-50'} shadow-sm`}>
            <FiInbox /> Inbox
            {unreadMessages > 0 && (
              <span className="w-5 h-5 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                {unreadMessages}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'profile' && (
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
            <div className="flex items-center gap-5 mb-8 pb-8 border-b border-gray-100">
              <div className="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center text-3xl font-bold text-rose-500">
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-gray-900">{user?.name}</h2>
                <p className="text-gray-400 text-sm">{user?.email}</p>
                <span className="badge bg-rose-50 text-rose-600 mt-1 capitalize">{user?.role}</span>
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                <div className="relative">
                  <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    className="input-field pl-11" placeholder="Your name" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                <div className="relative">
                  <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input value={user?.email} className="input-field pl-11 bg-gray-50 text-gray-400" disabled />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone</label>
                <div className="relative">
                  <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                    className="input-field pl-11" placeholder="10-digit phone" />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
                <FiSave size={15} /> {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-4">
            {loadingReviews ? (
              <div className="text-center py-10 text-gray-400">Loading reviews...</div>
            ) : reviews.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-gray-100">
                <FiStar className="mx-auto text-gray-300 mb-3" size={32} />
                <h3 className="text-gray-900 font-medium mb-1">No Reviews Yet</h3>
                <p className="text-gray-500 text-sm">You haven't reviewed any products yet.</p>
              </div>
            ) : (
              reviews.map((r) => (
                <div key={r.reviewId} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col md:flex-row gap-5">
                  {r.productImage && (
                    <img src={r.productImage} alt={r.productName} className="w-20 h-20 object-cover rounded-xl shrink-0 bg-gray-50" />
                  )}
                  <div className="flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                      <div>
                        <Link to={`/shop/${r.productSlug}`} className="font-medium text-gray-900 hover:text-rose-500 transition-colors">
                          {r.productName}
                        </Link>
                        <div className="flex items-center gap-2 mt-1">
                          <StarRating rating={r.rating} showCount={false} size={12} />
                          <span className="text-xs text-gray-400">• {new Date(r.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link to={`/shop/${r.productSlug}?tab=reviews`} className="text-gray-400 hover:text-blue-500 bg-gray-100 hover:bg-blue-50 p-2 rounded-lg transition-colors">
                          <FiEdit2 size={14} />
                        </Link>
                        <button onClick={() => handleDeleteReview(r.product, r.reviewId)} className="text-gray-400 hover:text-red-500 bg-gray-100 hover:bg-red-50 p-2 rounded-lg transition-colors">
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">{r.comment}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'custom-soaps' && (
          <div className="space-y-4">
            {loadingCustomSoaps ? (
              <div className="text-center py-10 text-gray-400">Loading your soap creations...</div>
            ) : customSoaps.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-gray-100">
                <FiDroplet className="mx-auto text-gray-300 mb-3" size={32} />
                <h3 className="text-gray-900 font-medium mb-1">No Custom Soaps</h3>
                <p className="text-gray-500 text-sm mb-4">You haven't built any custom soaps yet!</p>
                <Link to="/custom-builder" className="btn-primary text-sm inline-block">Build One Now</Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {customSoaps.map((soap) => (
                  <div key={soap._id} className="group flex flex-col bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 relative">
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-rose-300 to-amber-300"></div>

                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex items-start justify-between mb-5 relative">
                        <div className="flex items-center gap-3 pr-10 w-full">
                          <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-2xl shadow-inner text-rose-500 shrink-0">
                            {soap.shape === 'Heart' ? '💗' : soap.shape === 'Star' ? '⭐' : soap.shape === 'Flower' ? '🌸' : soap.shape === 'Leaf' ? '🌿' : '🧼'}
                          </div>
                          <div className="flex-1 min-w-0">
                            {editingNameId === soap._id ? (
                              <div className="flex items-center gap-1.5 w-full">
                                <input autoFocus value={tempName} onChange={e => setTempName(e.target.value)} onBlur={() => handleRenameSoap(soap)} onKeyDown={(e) => e.key === 'Enter' && handleRenameSoap(soap)} className="input-field py-1 px-3 text-sm flex-1 font-display font-medium text-gray-900 border-rose-200 bg-white shadow-inner" />
                                <button onMouseDown={(e) => e.preventDefault()} onClick={() => handleRenameSoap(soap)} className="p-1.5 bg-rose-500 text-white rounded-lg hover:bg-rose-600"><FiCheck /></button>
                              </div>
                            ) : (
                              <div className="flex items-center group/edit">
                                <h4 className="font-display font-bold text-xl text-gray-900 group-hover:text-rose-600 transition-colors truncate">
                                  {soap.recipeName || `Custom ${soap.shape || 'Soap'}`}
                                </h4>
                                <button onClick={() => { setEditingNameId(soap._id); setTempName(soap.recipeName || `Custom ${soap.shape || 'Soap'}`); }} className="ml-2 text-gray-300 hover:text-rose-500 opacity-0 group-hover/edit:opacity-100 transition-opacity p-1">
                                  <FiEdit2 size={13} />
                                </button>
                              </div>
                            )}
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-xs font-medium text-gray-400">Ordered {new Date(soap.orderedAt).toLocaleDateString()}</span>
                              {soap.isGift && <span className="bg-amber-100 text-amber-700 text-[9px] font-bold px-1.5 py-0.5 rounded-sm uppercase tracking-wider">Gift</span>}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => navigate('/custom-builder', { state: { editConfig: soap } })}
                          title="Load to Builder"
                          className="absolute top-0 right-0 w-8 h-8 rounded-full bg-gray-50 border border-gray-100 text-gray-500 flex items-center justify-center hover:bg-rose-500 hover:border-rose-500 hover:text-white transition-all shadow-sm"
                        >
                          <FiEdit2 size={13} />
                        </button>
                      </div>

                      <div className="space-y-4 flex-1">
                        <div className="flex items-center gap-3 text-sm">
                          <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center shrink-0">
                            <FiBox className="text-rose-500" size={14} />
                          </div>
                          <div className="flex-1">
                            <span className="text-xs text-gray-400 font-medium block">Soap Base</span>
                            <span className="text-gray-800 font-semibold">{soap.base}</span>
                            {soap.color && <span className="text-gray-400 font-medium ml-1">({soap.color})</span>}
                          </div>
                        </div>

                        {soap.ingredients?.length > 0 && (
                          <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center shrink-0 mt-0.5">
                              <FiFeather className="text-emerald-500" size={14} />
                            </div>
                            <div className="flex-1">
                              <span className="text-xs text-gray-400 font-medium block mb-1.5">Additives & Herbs</span>
                              <div className="flex flex-wrap gap-1.5">
                                {soap.ingredients.map(ing => (
                                  <span key={ing} className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs px-2.5 py-1 rounded-md font-medium">{ing}</span>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {soap.oils?.length > 0 && (
                          <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center shrink-0 mt-0.5">
                              <FiDroplet className="text-purple-500" size={14} />
                            </div>
                            <div className="flex-1">
                              <span className="text-xs text-gray-400 font-medium block mb-1.5">Fragrance & Oils</span>
                              <div className="flex flex-wrap gap-1.5">
                                {soap.oils.map(o => (
                                  <span key={o} className="bg-purple-50 text-purple-700 border border-purple-100 text-xs px-2.5 py-1 rounded-md font-medium">{o}</span>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'inbox' && (
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-gray-100">
                <FiInbox className="mx-auto text-gray-300 mb-3" size={32} />
                <h3 className="text-gray-900 font-medium mb-1">Your Inbox is Empty</h3>
                <p className="text-gray-500 text-sm">You have no messages at this time.</p>
              </div>
            ) : (
              messages.map(m => (
                <div key={m._id} className={`bg-white rounded-2xl p-6 shadow-sm border ${m.isRead ? 'border-gray-100' : 'border-rose-200 bg-rose-50/30'}`}>
                  <div className="flex justify-between items-start mb-2">
                    <h4 className={`font-display font-semibold ${m.isRead ? 'text-gray-900' : 'text-rose-600'}`}>{m.subject}</h4>
                    <span className="text-xs text-gray-400">{new Date(m.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">{m.body}</p>
                  {!m.isRead && (
                    <button onClick={async () => {
                      await messageAPI.markAsRead(m._id);
                      setMessages(prev => prev.map(msg => msg._id === m._id ? { ...msg, isRead: true } : msg));
                      updateUnreadMessages(Math.max(0, unreadMessages - 1));
                    }} className="mt-4 text-xs font-bold text-rose-500 hover:text-rose-600 flex items-center gap-1 bg-white border border-rose-100 px-3 py-1.5 rounded-lg shadow-sm">
                      <FiCheck size={14} /> Mark as read
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
